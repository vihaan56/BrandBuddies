import { PERMISSION_GROUPS, PERMISSION_MAP } from '../../../shared/rbac.js';

export default function PermissionMatrix({
  selectedPermissions = [],
  onChange,
  disabled = false,
  allowManageAdmins = false,
  showSummary = true,
}) {
  const selectedSet = new Set(selectedPermissions);

  const togglePermission = (key) => {
    if (disabled) return;
    if (key === 'security.manage_admins' && !allowManageAdmins) return;
    const next = new Set(selectedSet);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    onChange(Array.from(next));
  };

  const toggleGroup = (group, selectAll) => {
    if (disabled) return;
    const next = new Set(selectedSet);
    for (const p of group.permissions) {
      if (p.key === 'security.manage_admins' && !allowManageAdmins) continue;
      if (selectAll) {
        next.add(p.key);
      } else {
        next.delete(p.key);
      }
    }
    onChange(Array.from(next));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {PERMISSION_GROUPS.map((group) => {
          const selectableKeys = group.permissions
            .filter((p) => allowManageAdmins || p.key !== 'security.manage_admins')
            .map((p) => p.key);
          const allSelected =
            selectableKeys.length > 0 && selectableKeys.every((k) => selectedSet.has(k));
          const activeInGroup = group.permissions.filter((p) => selectedSet.has(p.key)).length;

          return (
            <fieldset
              key={group.id}
              className="border border-[#E5E5E5] bg-[#FFFFFF] p-4"
            >
              <div className="flex items-start justify-between gap-2 border-b border-[#F0F0F0] pb-3">
                <div>
                  <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-[#080808]">
                    {group.code}. {group.label}
                  </legend>
                  <p className="mt-1 text-xs text-[#595959]">{group.description}</p>
                </div>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group, !allSelected)}
                    className="shrink-0 border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#080808] hover:border-[#080808]"
                  >
                    {allSelected ? 'Clear' : 'Select All'} ({activeInGroup}/{group.permissions.length})
                  </button>
                )}
              </div>

              <div className="mt-3 space-y-2">
                {group.permissions.map((perm) => {
                  const checked = selectedSet.has(perm.key);
                  const restricted = perm.key === 'security.manage_admins' && !allowManageAdmins;
                  const checkboxId = `perm-${perm.key.replace(/\./g, '-')}`;
                  return (
                    <label
                      key={perm.key}
                      htmlFor={checkboxId}
                      className={`flex items-start gap-3 p-1.5 text-sm transition-colors ${
                        disabled || restricted
                          ? 'cursor-not-allowed opacity-60'
                          : 'cursor-pointer hover:bg-[#F5F4F0]'
                      }`}
                    >
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={checked}
                        disabled={disabled || restricted}
                        onChange={() => togglePermission(perm.key)}
                        className="mt-0.5 h-4 w-4 accent-[#080808]"
                      />
                      <span className="flex-1">
                        <span className="block font-medium text-[#080808]">{perm.label}</span>
                        <span className="block text-xs text-[#595959]">
                          <code className="text-[11px]">{perm.key}</code> — {perm.description}
                          {restricted ? ' (Super Admin only)' : ''}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>

      {showSummary && (
        <div className="border border-[#080808] bg-[#F5F4F0] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#080808]">
              Active Permissions Preview ({selectedPermissions.length} selected)
            </h3>
            <span className="text-xs text-[#595959]">
              Enforced server-side immediately upon saving
            </span>
          </div>
          {selectedPermissions.length === 0 ? (
            <p className="mt-2 text-xs text-[#595959]">
              No module permissions selected. This account will only be able to sign in and manage its own password/MFA.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {selectedPermissions.map((key) => (
                <span
                  key={key}
                  className="inline-flex items-center border border-[#D4D4D4] bg-[#FFFFFF] px-2 py-0.5 text-[11px] text-[#080808]"
                  title={PERMISSION_MAP.get(key)?.label || key}
                >
                  {key}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
