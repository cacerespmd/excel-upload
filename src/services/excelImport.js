import API from "./api";

// Get config fields for a specific Excel table
export const getExcelConfig = async (tableName, uniqueFieldName = null) => {
  try {
    const response = await API.get(
      "/super-admin/excel/imports/config",
      {
        params: {
          table_name: tableName,
          ...(uniqueFieldName && {
            unique_field_name: uniqueFieldName,
          }),
        },
      }
    );

    return {
      error: null,
      data: response.data,
    };
  } catch (error) {
    return {
      error: error.response?.data || error.message,
      data: null,
    };
  }
};

// Import Excel file
export const importExcel = async (file) => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await API.post(
      "/super-admin/excel/import",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return {
      error: null,
      data: response.data,
    };
  } catch (error) {
    return {
      error: error.response?.data || error.message,
      data: null,
    };
  }
};

// Get list of imported Excel files
export const getExcelImports = async () => {
  try {
    const response = await API.get(
      "/super-admin/excel/imports"
    );

    return {
      error: null,
      data: response.data,
    };
  } catch (error) {
    return {
      error: error.response?.data || error.message,
      data: null,
    };
  }
};

// Get one imported Excel file and its data/config
export const getExcelImport = async (id) => {
  try {
    const response = await API.get(
      `/super-admin/excel/imports/${id}`
    );

    return {
      error: null,
      data: response.data,
    };
  } catch (error) {
    return {
      error: error.response?.data || error.message,
      data: null,
    };
  }
};

// Delete imported Excel file
export const deleteExcelImport = async (id) => {
  try {
    const response = await API.delete(
      `/super-admin/excel/imports/${id}`
    );

    return {
      error: null,
      data: response.data,
    };
  } catch (error) {
    return {
      error: error.response?.data || error.message,
      data: null,
    };
  }
};

export const saveExcelRow = async (importId, values, rowId = null) => {
  try {
    const url = `/super-admin/excel/imports/${importId}/rows`;
    const response = rowId === null
      ? await API.post(url, values)
      : await API.patch(`${url}/${rowId}`, values);
    return { error: null, data: response.data };
  } catch (error) {
    return { error: error.response?.data || { message: error.message }, data: null };
  }
};
