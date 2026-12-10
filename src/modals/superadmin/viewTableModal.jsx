import { useState } from "react";
import { saveExcelRow } from "../../services/excelImport";
import { FaFileExcel, FaTimes, FaPlus, FaPen, FaSearch, FaCheck } from "react-icons/fa";

export default function ViewTableModal({
  selectedImport,
  loadingTable,
  closeModal,
  onRowSaved,
}) {
  const [search, setSearch] = useState("");
  const [editor, setEditor] = useState(null);
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const editableFields = (selectedImport?.configs || []).flatMap((config) => {
    const type = config.data_type?.trim().toLowerCase();
    const name = config.unique_field_name?.trim()
      .replace(/([a-z0-9])([A-Z])/g, "$1_$2").replace(/\s+/g, "_").toLowerCase();
    const column = name === "id" ? "excel_id" : name;
    if (!["integer", "text"].includes(type) ||
        !selectedImport?.columns?.includes(column) ||
        ["id", "created_at", "updated_at"].includes(column)) return [];
    return [{ column, type, reference: config.reference === true, required: ["yes", "y", "true", "1", "mandatory", "required"]
      .includes(config.mandatory?.trim().toLowerCase()) }];
  }).filter((field, index, fields) => fields.findIndex((item) => item.column === field.column) === index);

  const openEditor = (row = null) => {
    setEditor({ row });
    setValues(Object.fromEntries(editableFields.map(({ column }) => [column, row?.[column] ?? ""])));
    setErrors({});
    setMessage("");
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setErrors({});
    setMessage("");
    const payload = Object.fromEntries(editableFields.map(({ column }) => [
      column, values[column] === "" ? null : values[column],
    ]));
    const result = await saveExcelRow(selectedImport.id, payload, editor.row?.id ?? null);
    setSaving(false);
    if (result.error) {
      setErrors(result.error.errors || {});
      setMessage(result.error.message || "Failed to save row.");
      return;
    }
    onRowSaved(result.data.data, !editor.row);
    setEditor(null);
    setMessage(result.data.message || "Row saved successfully.");
  };

  const normalizeColumnName = (value) => {
    return value
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  };

  const formatColumnName = (column) => {
    return column
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  /*
   * Get only columns that are:
   *
   * 1. Marked "On Screen" in excel_configs
   * 2. Actually exist in the dynamic table
   */
  const visibleColumns =
    selectedImport?.configs
      ?.filter(
        (config) => config.on_screen === "On Screen"
      )
      .map((config) => {
        const configName = normalizeColumnName(
          config.unique_field_name
        );

        return selectedImport?.columns?.find(
          (column) =>
            normalizeColumnName(column) === (configName === "id" ? "excelid" : configName)
        );
      })
      .filter(Boolean) || [];

  const rows = (selectedImport?.rows || []).filter((row) =>
    visibleColumns.some((column) => String(row[column] ?? "").toLowerCase().includes(search.toLowerCase())) || !search,
  );
  const dismiss = () => { if (!saving) closeModal(); };
  const primaryButton = "inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6" onClick={dismiss} onKeyDown={(event) => { if (event.key === "Escape") dismiss(); }}>
      <div role="dialog" aria-modal="true" aria-label="Imported table" className="flex h-[90dvh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-xl text-emerald-600"><FaFileExcel /></div>
            <div className="min-w-0">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Dataset workspace</p>
              <h2 className="truncate text-lg font-semibold text-slate-900">{loadingTable ? "Loading dataset…" : selectedImport?.original_filename}</h2>
              <p className="mt-1 truncate font-mono text-xs text-slate-400">{selectedImport?.table_name}</p>
            </div>
          </div>
          <button type="button" disabled={saving} onClick={dismiss} aria-label="Close dataset" className="rounded-full bg-slate-100 p-3 text-slate-500 transition hover:bg-slate-200 disabled:opacity-40"><FaTimes /></button>
        </div>
        {loadingTable ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-sm text-slate-500"><div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-100 border-t-blue-600" />Loading your records…</div>
        ) : (
          <>
            {message && <div role="status" className={`mx-5 mt-4 rounded-xl border px-4 py-3 text-sm ${Object.keys(errors).length ? "border-red-100 bg-red-50 text-red-700" : "border-blue-100 bg-blue-50 text-blue-700"}`}>{message}</div>}
            <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
              <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-7">
                  <div><h3 className="font-semibold text-slate-900">Records <span className="ml-2 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-500">{selectedImport?.row_count ?? 0}</span></h3><p className="mt-1 text-xs text-slate-400">Browse and manage your dataset.</p></div>
                  <button type="button" disabled={!editableFields.length || saving} onClick={() => openEditor()} className={primaryButton}><FaPlus className="text-xs" />Add record</button>
                  <div className="relative w-full"><FaSearch className="absolute left-3.5 top-3.5 text-xs text-slate-400" /><input aria-label="Search records" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search records…" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50" /></div>
                </div>
                <div className="min-h-0 flex-1 overflow-auto border-t border-slate-100">
                  <table className="min-w-full text-left text-sm">
                    <thead className="sticky top-0 z-10 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3.5 font-semibold">#</th>{visibleColumns.map((column) => <th key={column} className="whitespace-nowrap px-5 py-3.5 font-semibold">{formatColumnName(column)}</th>)}<th className="px-5 py-3.5 text-right font-semibold">Action</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {rows.map((row, index) => <tr key={row.id ?? index} className={`transition hover:bg-blue-50/40 ${editor?.row?.id === row.id ? "bg-blue-50/60" : ""}`}><td className="px-5 py-4 text-xs tabular-nums text-slate-400">{String(index + 1).padStart(2, "0")}</td>{visibleColumns.map((column) => <td key={column} title={String(row[column] ?? "")} className="max-w-72 truncate whitespace-nowrap px-5 py-4 text-slate-600">{row[column] === "" || row[column] == null ? <span className="text-slate-300">—</span> : String(row[column])}</td>)}<td className="px-5 py-3 text-right"><button type="button" disabled={saving || !editableFields.length || row.id == null} onClick={() => openEditor(row)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-40"><FaPen className="text-[10px]" />Edit</button></td></tr>)}
                      {!rows.length && <tr><td colSpan={visibleColumns.length + 2} className="px-6 py-20 text-center"><FaSearch className="mx-auto mb-3 text-xl text-slate-300" /><p className="font-medium text-slate-700">{search ? "No matching records" : "Your dataset is ready for records"}</p><p className="mt-1 text-xs text-slate-400">{search ? "Try another search term." : "Add a record to get started."}</p></td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
              {editor && <form onSubmit={handleSave} className="flex max-h-[55dvh] w-full shrink-0 flex-col border-t border-slate-200 bg-slate-50 lg:max-h-none lg:w-96 lg:border-l lg:border-t-0">
                <div className="flex items-start justify-between border-b border-slate-200 p-5"><div><span className="text-[10px] font-bold uppercase tracking-widest text-blue-600">{editor.row ? "Update details" : "New entry"}</span><h3 className="mt-1 text-lg font-semibold text-slate-900">{editor.row ? "Edit record" : "Add record"}</h3><p className="mt-1 text-xs text-slate-500">Fields marked * are required.</p></div><button type="button" disabled={saving} onClick={() => { setEditor(null); setMessage(""); }} aria-label="Close record editor" className="rounded-lg p-2 text-slate-400 hover:bg-slate-200"><FaTimes /></button></div>
                <div className="min-h-0 flex-1 overflow-y-auto p-5"><fieldset disabled={saving} className="space-y-4">{editableFields.map(({ column, type, required, reference }) => <label key={column} className="block text-xs font-semibold text-slate-600">{formatColumnName(column)}{reference && <span className="ml-2 font-normal italic text-amber-600">*reference type</span>}{required && <span className="ml-1 text-blue-600">*</span>}<input autoFocus={column === editableFields[0]?.column} type={type === "integer" ? "number" : "text"} step={type === "integer" ? "1" : undefined} required={required} value={values[column] ?? ""} placeholder={type === "integer" ? "Enter a number" : `Enter ${formatColumnName(column).toLowerCase()}`} onChange={(event) => setValues((current) => ({ ...current, [column]: event.target.value }))} aria-invalid={Boolean(errors[column])} aria-describedby={errors[column] ? `error-${column}` : undefined} className={`mt-2 block w-full rounded-xl border bg-white px-3.5 py-3 text-sm font-normal text-slate-900 outline-none transition placeholder:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 disabled:opacity-50 ${errors[column] ? "border-red-400" : "border-slate-200"}`} />{errors[column] && <span id={`error-${column}`} className="mt-1.5 block font-normal text-red-600">{[].concat(errors[column]).join(" ")}</span>}</label>)}</fieldset>
                  {(selectedImport?.configs || []).filter((config) => config.reference === true && !["integer", "text"].includes(config.data_type?.trim().toLowerCase())).map((config) => (
                    <div key={config.id ?? config.unique_field_name} className="mt-4 rounded-xl border border-amber-100 bg-amber-50 px-3.5 py-3">
                      <p className="text-xs font-semibold text-slate-600">{formatColumnName(config.unique_field_name)}</p>
                      <p className="mt-1 text-xs italic text-amber-600">*reference type</p>
                    </div>
                  ))}{errors.row && <p className="mt-3 text-sm text-red-600">{[].concat(errors.row).join(" ")}</p>}</div>
                <div className="flex gap-2 border-t border-slate-200 bg-white p-5"><button disabled={saving} className={`${primaryButton} flex-1`}>{saving ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <FaCheck className="text-xs" />}{saving ? "Saving…" : "Save record"}</button><button type="button" disabled={saving} onClick={() => { setEditor(null); setMessage(""); }} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40">Cancel</button></div>
              </form>}
            </div>
            <div className="flex shrink-0 items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-400"><span>{rows.length} records shown · {visibleColumns.length} columns</span><span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{editableFields.length ? "Save to apply your changes" : "No editable fields configured"}</span></div>
          </>
        )}
      </div>
    </div>
  );
}
