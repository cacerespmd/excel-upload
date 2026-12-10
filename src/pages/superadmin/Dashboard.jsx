import { useEffect, useRef, useState } from "react";
import { BiImport, BiSearch, BiTable } from "react-icons/bi";
import { FaFileExcel, FaRegEye } from "react-icons/fa";
import { IoMdLogOut } from "react-icons/io";
import {
  importExcel,
  getExcelImports,
  getExcelImport,
  getExcelConfig,
  deleteExcelImport,
} from "../../services/excelImport";

import ViewTableModal from "../../modals/superadmin/viewTableModal";
import { logout } from "../../services/auth";
import { MdOutlineDeleteForever } from "react-icons/md";

export default function Dashboard() {
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [imports, setImports] = useState([]);
  const [loadingImports, setLoadingImports] = useState(false);

  const [search, setSearch] = useState("");

  // Selected table modal
  const [selectedImport, setSelectedImport] = useState(null);
  const [loadingTable, setLoadingTable] = useState(false);

  /*
  |--------------------------------------------------------------------------
  | Import
  |--------------------------------------------------------------------------
  */

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    setFile(selectedFile);
    setMessage("");
    setLoading(true);

    const result = await importExcel(selectedFile);

    setLoading(false);

    if (result.error) {
      setMessage(result.error?.message || "Failed to import Excel file.");

      return;
    }

    setMessage("Excel file imported successfully.");

    // Reset input
    event.target.value = "";

    // Refresh table
    await loadImports();
  };

  /*
  |--------------------------------------------------------------------------
  | Load imports
  |--------------------------------------------------------------------------
  */

  const loadImports = async () => {
    setLoadingImports(true);

    const result = await getExcelImports();

    setLoadingImports(false);

    if (result.error) {
      setMessage(result.error?.message || "Failed to load imported files.");

      return;
    }

    setImports(result.data?.data || []);
  };

  /*
  |--------------------------------------------------------------------------
  | View table
  |--------------------------------------------------------------------------
  */

  const handleViewTable = async (id) => {
    setLoadingTable(true);
    setSelectedImport(null);

    // Get the imported table/data
    const result = await getExcelImport(id);

    if (result.error) {
      setLoadingTable(false);

      setMessage(result.error?.message || "Failed to load table data.");

      return;
    }

    const importedData = result.data?.data;

    // Get config using table_name
    const configResult = await getExcelConfig(importedData?.table_name);

    setLoadingTable(false);

    if (configResult.error) {
      setMessage(
        configResult.error?.message || "Failed to load table configuration.",
      );

      // Still show the table even if config fails
      setSelectedImport(importedData);

      return;
    }

    const configs = configResult.data?.data || [];

    setSelectedImport({
      ...importedData,
      configs,
    });
  };

  /*
  |--------------------------------------------------------------------------
  | Close modal
  |--------------------------------------------------------------------------
  */

  const closeModal = () => {
    setSelectedImport(null);
  };

  /*
  |--------------------------------------------------------------------------
  | Filter imports
  |--------------------------------------------------------------------------
  */

  const filteredImports = imports.filter((item) => {
    const query = search.toLowerCase();

    return (
      item.original_filename?.toLowerCase().includes(query) ||
      item.table_name?.toLowerCase().includes(query)
    );
  });

  /*
  |--------------------------------------------------------------------------
  | Initial load
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    // Load the initial dataset list after mounting.
    loadImports();
  }, []);

  const handleLogout = async () => {
    try {
      const response = await logout();

      if (response.error) {
        setMessage(response.error?.message || "Failed to logout.");
        return;
      }

      // Remove authentication token
      localStorage.removeItem("token");

      // Redirect to login
      window.location.href = "/";
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this imported Excel file?",
    );

    if (!confirmed) {
      return;
    }

    const result = await deleteExcelImport(id);

    if (result.error) {
      setMessage(
        result.error?.message || "Failed to delete imported Excel file.",
      );
      return;
    }

    setMessage("Excel file removed successfully.");

    // Refresh the list
    await loadImports();
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-10">
      <div className="mx-auto max-w-7xl">
        {/* ============================================================ */}
        {/* Header */}
        {/* ============================================================ */}

        <div className="mb-8 rounded-2xl border border-white bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="bg-blue-50 w-fit px-2.5 py-1 rounded-full">
                <p className="text-xs font-medium text-blue-600 uppercase">
                  Super Admin
                </p>
              </div>

              <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
                Your data, organized.
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                A single workspace to import, explore, and keep your records up to date.
              </p>
            </div>

            {/* Import button */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={handleFileChange}
              />

              <button
                type="button"
                onClick={handleLogout}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <IoMdLogOut className="text-lg" />
                {/* {loading ? "Importing..." : "Import Excel"} */}
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* Success / Error Message */}
        {/* ============================================================ */}

        {message && (
          <div className="mb-6 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">
            {message}
          </div>
        )}

        {/* ============================================================ */}
        {/* Statistics */}
        {/* ============================================================ */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Total files */}
          <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Imported Files
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {imports.length}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-50">
                <FaFileExcel className="text-xl text-green-600" />
              </div>
            </div>
          </div>

          {/* Total rows */}
          <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Records
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {imports.reduce(
                    (total, item) => total + Number(item.row_count || 0),
                    0,
                  )}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50">
                <BiTable className="text-2xl text-blue-600" />
              </div>
            </div>
          </div>

          {/* Latest */}
          <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-500">
                  Latest Import
                </p>

                <p className="mt-2 truncate text-sm font-semibold text-gray-900">
                  {imports.length > 0
                    ? imports[0].original_filename
                    : "No imports yet"}
                </p>
              </div>

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-purple-50">
                <FaFileExcel className="text-xl text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* Import Drop Area */}
        {/* ============================================================ */}

        <div className="mb-8 rounded-2xl border border-dashed border-blue-200 bg-blue-50/40 p-8 sm:p-10">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-50">
              <FaFileExcel className="text-2xl text-green-600" />
            </div>

            <h2 className="text-base font-semibold text-gray-900">
              Bring your data into the workspace
            </h2>

            <p className="mt-1 max-w-md text-sm text-gray-500">
              Upload an Excel or CSV file. Your columns and records will
              automatically be detected and imported.
            </p>

            <button
              type="button"
              onClick={handleImportClick}
              disabled={loading}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:opacity-50"
            >
              <BiImport className="text-lg" />
              {loading ? "Importing your file…" : "Upload a file"}
            </button>

            <p className="mt-3 text-xs text-gray-400">
              Supported: .xlsx, .xls, .csv · Maximum 50MB
            </p>

            {file && (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2">
                <FaFileExcel className="text-green-600" />

                <span className="max-w-xs truncate text-sm text-gray-700">
                  {file.name}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ============================================================ */}
        {/* Imported Data */}
        {/* ============================================================ */}

        <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
          {/* Table header */}
          <div className="flex flex-col gap-4 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Imported Data
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Open a dataset to browse, add, or edit its records.
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-72">
              <BiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search files..."
                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            {loadingImports ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-14 animate-pulse rounded-lg bg-gray-100"
                  />
                ))}
              </div>
            ) : filteredImports.length === 0 ? (
              /* Empty state */
              <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                  <FaFileExcel className="text-2xl text-gray-400" />
                </div>

                <h3 className="text-base font-semibold text-gray-900">
                  {search ? "No matching files" : "No imported files"}
                </h3>

                <p className="mt-1 max-w-sm text-sm text-gray-500">
                  {search
                    ? "Try searching with a different filename or table name."
                    : "Import your first Excel file to see it listed here."}
                </p>
              </div>
            ) : (
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      File
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Table
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Records
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Imported
                    </th>

                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredImports.map((item) => (
                    <tr
                      key={item.id}
                      className="group transition hover:bg-gray-50"
                    >
                      {/* File */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50">
                            <FaFileExcel className="text-lg text-green-600" />
                          </div>

                          <div className="min-w-0">
                            <p className="max-w-xs truncate font-medium text-gray-900">
                              {item.original_filename}
                            </p>

                            <p className="text-xs text-gray-400">
                              Excel dataset
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Table */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="rounded-md bg-gray-100 px-2.5 py-1 font-mono text-xs text-gray-600">
                          {item.table_name}
                        </span>
                      </td>

                      {/* Rows */}
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="font-medium text-gray-700">
                          {Number(item.row_count || 0).toLocaleString()}
                        </span>

                        <span className="ml-1 text-gray-400">rows</span>
                      </td>

                      {/* Date */}
                      <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                        {new Date(item.created_at).toLocaleDateString()}
                      </td>

                      {/* Action */}
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleViewTable(item.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 mr-2"
                        >
                          <FaRegEye />
                          Open dataset
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-red-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <MdOutlineDeleteForever />
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* Table Modal */}
      {/* ============================================================ */}

      {(loadingTable || selectedImport) && (
        <ViewTableModal
          selectedImport={selectedImport}
          loadingTable={loadingTable}
          closeModal={closeModal}
          onRowSaved={(row, adding) => {
            setSelectedImport((current) => ({
              ...current,
              rows: adding
                ? [...current.rows, row]
                : current.rows.map((item) => item.id === row.id ? row : item),
              row_count: Number(current.row_count || 0) + (adding ? 1 : 0),
            }));
            if (adding) {
              setImports((current) => current.map((item) => item.id === selectedImport.id
                ? { ...item, row_count: Number(item.row_count || 0) + 1 }
                : item));
            }
          }}
        />
      )}
    </div>
  );
}
