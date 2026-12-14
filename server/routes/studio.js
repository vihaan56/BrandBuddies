import { initialPackages } from '../db/packageDefaults.js';
import { randomUUID } from 'node:crypto';
import { sections, templates, privateTemplates, stages, offers } from '../../shared/studio.js';
import { authenticateRequest, requirePermission } from '../middleware/auth.js';
import { HttpError, parseJsonBody } from '../middleware/http.js';
import { recordAudit } from '../services/audit.js';

function validate(condition, message) {
  if (!condition) throw new HttpError(422, 'INVALID_FIELD', message);
}

function fields(template, input) {
  validate(input && typeof input === 'object', 'Enter the required details.');
  return Object.fromEntries(
    Object.entries(template).map(([key, fallback]) => {
      const value = input[key] ?? fallback;
      validate(typeof value === typeof fallback, 'Invalid ' + key);
      if (typeof value === 'boolean') return [key, value];
      validate(value.length <= 5000, key + ' exceeds 5,000 characters.');
      if (value && /^(heroImage|aboutImage|darkLogo|lightLogo|photo)$/.test(key)) {
        validate(
          /^(https:\/\/|\/(?!\/))/.test(value),
          'Use an HTTPS image or a path from Media Library.'
        );
      }
      return [key, value.trim()];
    })
  );
}

function cleanSection(name, input) {
  if (!Array.isArray(sections[name])) return fields(sections[name], input);
  validate(Array.isArray(input) && input.length <= 200, 'Use up to 200 entries.');
  const list = input.map((item) => {
    const row = fields(templates[name], item);
    if (row.published) {
      if ('approved' in row) validate(row.approved, 'Confirm permission to publish this material.');
      const required = {
        packages: ['name', 'inclusions'],
        testimonials: ['name', 'quote'],
        faq: ['question', 'answer'],
        results: ['projectSlug', 'metric', 'timeframe', 'explanation'],
      };
      for (const key of required[name]) validate(row[key], 'Complete ' + key + ' before publishing.');
    }
    if (name === 'availability') {
      validate(Number.isFinite(Date.parse(row.start)), 'Choose a date and time.');
      row.start = new Date(row.start).toISOString();
    }
    return row;
  });
  if (name === 'availability') {
    list.sort((a, b) => a.start.localeCompare(b.start));
    validate(
      list.every((r, i) => !i || Date.parse(r.start) - Date.parse(list[i - 1].start) >= 1200000),
      'Allow at least 20 minutes between appointments.'
    );
  }
  return list;
}

async function readSection(db, name) {
  const row = await db.get('SELECT * FROM studio_sections WHERE name=$1', [name]);
  const data = row ? JSON.parse(row.data) : name === 'packages' ? initialPackages : sections[name];
  return {
    data: Array.isArray(data) ? data : { ...sections[name], ...data },
    revision: row?.revision || '',
  };
}

export async function publicStudio(db) {
  const result = { ...sections, packages: initialPackages };
  for (const row of await db.all('SELECT name,data FROM studio_sections')) {
    if (!Object.hasOwn(sections, row.name)) continue;
    const data = JSON.parse(row.data);
    result[row.name] = Array.isArray(data) ? data : { ...sections[row.name], ...data };
  }
  for (const name of ['packages', 'faq', 'testimonials', 'results']) {
    result[name] = result[name].filter((item) => item.published && item.approved !== false);
  }
  // Full scope and exclusions stay in the dashboard for follow-up conversations.
  result.packages = result.packages.map(({ name, startingPrice, billing, audience, recommended }) =>
    ({ name, startingPrice, billing, audience, recommended }));
  const taken = new Set(
    (
      await db.all('SELECT slot FROM studio_records WHERE slot IS NOT NULL AND slot > $1', [
        new Date().toISOString(),
      ])
    ).map((r) => r.slot)
  );
  result.availability = result.identity.consultation
    ? result.availability.filter((r) => Date.parse(r.start) > Date.now() && !taken.has(r.start))
    : [];
  return result;
}

export async function addEnquiry(db, details, slot) {
  if (slot) {
    const studio = await publicStudio(db);
    if (details.service !== offers.consultation || !studio.availability.some((r) => r.start === slot)) {
      throw new HttpError(
        409,
        'UNAVAILABLE',
        'This time is no longer available. Please choose another time.'
      );
    }
  }
  const now = new Date().toISOString();
  const data = { ...details, stage: stages[0], notes: '' };
  const saved = await db.run(
    `INSERT INTO studio_records(id,kind,data,slot,created_at,updated_at)
    VALUES($1,'enquiries',$2,$3,$4,$4) ON CONFLICT(slot) DO NOTHING`,
    [randomUUID(), JSON.stringify(data), slot || null, now]
  );
  if (!saved.changes)
    throw new HttpError(
      409,
      'UNAVAILABLE',
      'This appointment has just been taken. Choose another time.'
    );
}

export async function publicView(req, db) {
  const { page } = await parseJsonBody(req);
  const path = /^\/(about|work|services|insights|contact)(\/[-a-z0-9]{1,80})?$/.test(page) ? page : '/';
  const day = new Date().toISOString().slice(0, 10);
  await db.run(
    `INSERT INTO studio_views(day,page,views) VALUES($1,$2,1)
    ON CONFLICT(day,page) DO UPDATE SET views=studio_views.views+1`,
    [day, path]
  );
}

export async function studioAdmin(req, db, path) {
  const [, kind, name, id] = path.split('/');
  const user = await authenticateRequest(req, db);
  const method = req.method;
  const permission =
    kind === 'analytics'
      ? 'studio.analytics'
      : kind === 'sections' && name !== 'availability'
        ? 'settings.edit'
        : 'studio.crm';
  await requirePermission(user, permission, db, req, 'studio');
  const audit = (targetId) =>
    recordAudit(db, {
      module: 'studio',
      actorUserId: user.user.id,
      actorEmail: user.user.email,
      action: [name, method.toLowerCase()].join('.'),
      targetId,
    });
  if (kind === 'analytics' && method === 'GET') {
    const start = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
    const pages = await db.all(
      'SELECT page,SUM(views) AS total FROM studio_views WHERE day >= $1 GROUP BY page ORDER BY total DESC',
      [start]
    );
    const leads = await db.get(
      "SELECT COUNT(*) AS total,COUNT(slot) AS appointments FROM studio_records WHERE kind='enquiries' AND created_at >= $1",
      [start]
    );
    return { pages, ...leads };
  }
  if (kind === 'sections' && Object.hasOwn(sections, name)) {
    if (method === 'GET') {
      const section = await readSection(db, name);
      if (name === 'availability')
        section.booked = (await db.all('SELECT slot FROM studio_records WHERE slot IS NOT NULL')).map(
          (r) => r.slot
        );
      return section;
    }
    if (method === 'PUT') {
      const { data, revision } = await parseJsonBody(req);
      const next = cleanSection(name, data);
      if (name === 'availability') {
        const booked = await db.all('SELECT slot FROM studio_records WHERE slot > $1', [
          new Date().toISOString(),
        ]);
        validate(
          booked.every((r) => next.some((item) => item.start === r.slot)),
          'Release booked times in Enquiries before removing them.'
        );
      }
      const updated = randomUUID();
      const result = await db.run(
        `INSERT INTO studio_sections(name,data,revision) VALUES($1,$2,$3)
        ON CONFLICT(name) DO UPDATE SET data=$2,revision=$3 WHERE studio_sections.revision=$4`,
        [name, JSON.stringify(next), updated, revision || '']
      );
      if (!result.changes)
        throw new HttpError(409, 'CONFLICT', 'Another editor saved changes. Reload before saving.');
      await audit(name);
      return { data: next, revision: updated };
    }
  }
  if (kind === 'records' && (name === 'enquiries' || Object.hasOwn(privateTemplates, name))) {
    const list = async () =>
      (await db.all('SELECT * FROM studio_records WHERE kind=$1 ORDER BY created_at DESC', [name])).map(
        (r) => ({ ...JSON.parse(r.data), id: r.id, slot: r.slot, created: r.created_at })
      );
    if (method === 'GET') return { items: await list() };
    const old = id && (await db.get('SELECT * FROM studio_records WHERE kind=$1 AND id=$2', [name, id]));
    if (id && !old) throw new HttpError(404, 'MISSING', 'Record not found.');
    if (method === 'DELETE' && old) {
      if (name === 'clients') {
        const jobs = await db.all("SELECT data FROM studio_records WHERE kind='assignments'");
        validate(
          !jobs.some((j) => JSON.parse(j.data).clientId === id),
          'Reassign this client’s projects first.'
        );
      }
      await db.run('DELETE FROM studio_records WHERE id=$1', [id]);
      await audit(id);
      return { items: await list() };
    }
    if (method === 'PUT') {
      const body = await parseJsonBody(req);
      const now = new Date().toISOString();
      let data,
        slot = old?.slot || null;
      if (name === 'enquiries') {
        validate(old && stages.includes(body.stage), 'Select an enquiry and a stage.');
        data = { ...JSON.parse(old.data), ...fields({ stage: 'New', notes: '' }, body) };
        if (body.release === true) slot = null;
      } else {
        data = fields(privateTemplates[name], body);
        validate(data.name, 'Name is required.');
        if (name === 'assignments')
          validate(
            await db.get("SELECT id FROM studio_records WHERE kind='clients' AND id=$1", [
              data.clientId,
            ]),
            'Choose a client first.'
          );
      }
      const key = id || randomUUID();
      if (old)
        await db.run('UPDATE studio_records SET data=$1,updated_at=$2,slot=$3 WHERE id=$4', [
          JSON.stringify(data),
          now,
          slot,
          key,
        ]);
      else
        await db.run(
          'INSERT INTO studio_records(id,kind,data,created_at,updated_at) VALUES($1,$2,$3,$4,$4)',
          [key, name, JSON.stringify(data), now]
        );
      await audit(key);
      return { items: await list() };
    }
  }
  throw new HttpError(404, 'NOT_FOUND', 'Unknown studio action.');
}
