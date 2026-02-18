/**
 * Dropbox Integration Module
 *
 * Configure DROPBOX_ACCESS_TOKEN, DROPBOX_APP_KEY, DROPBOX_APP_SECRET in .env
 * to enable Dropbox functionality.
 *
 * This module provides:
 * - Client folder creation with standard structure
 * - File upload/download
 * - Document search within client folders
 */

const DROPBOX_BASE_PATH = "/Clientes";

export interface DropboxClientFolder {
  basePath: string;
  subfolders: string[];
}

export function getClientFolderPath(
  lastName: string,
  firstName: string,
  caseNumber: string
): string {
  const sanitized = `${lastName}_${firstName}_${caseNumber}`
    .replace(/[^a-zA-Z0-9_-]/g, "_");
  return `${DROPBOX_BASE_PATH}/${sanitized}`;
}

export function getClientFolderStructure(
  lastName: string,
  firstName: string,
  caseNumber: string
): DropboxClientFolder {
  const basePath = getClientFolderPath(lastName, firstName, caseNumber);
  return {
    basePath,
    subfolders: [
      `${basePath}/Documentos_Cliente`,
      `${basePath}/Formularios`,
      `${basePath}/Mociones_Escritos`,
      `${basePath}/Correspondencia`,
      `${basePath}/Contrato_Pagos`,
    ],
  };
}

/**
 * Create client folder structure in Dropbox.
 * Requires DROPBOX_ACCESS_TOKEN to be configured.
 */
export async function createClientFolders(
  lastName: string,
  firstName: string,
  caseNumber: string
): Promise<{ success: boolean; path: string; error?: string }> {
  const accessToken = process.env.DROPBOX_ACCESS_TOKEN;
  if (!accessToken) {
    return {
      success: false,
      path: "",
      error: "Dropbox not configured. Set DROPBOX_ACCESS_TOKEN in .env",
    };
  }

  const structure = getClientFolderStructure(lastName, firstName, caseNumber);

  try {
    // Create each subfolder
    for (const folder of structure.subfolders) {
      await fetch("https://api.dropboxapi.com/2/files/create_folder_v2", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          path: folder,
          autorename: false,
        }),
      });
    }

    return { success: true, path: structure.basePath };
  } catch (error) {
    return {
      success: false,
      path: structure.basePath,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Upload a file to a client's Dropbox folder.
 */
export async function uploadFile(
  dropboxPath: string,
  fileContent: Buffer,
  fileName: string
): Promise<{ success: boolean; path?: string; error?: string }> {
  const accessToken = process.env.DROPBOX_ACCESS_TOKEN;
  if (!accessToken) {
    return {
      success: false,
      error: "Dropbox not configured. Set DROPBOX_ACCESS_TOKEN in .env",
    };
  }

  try {
    const fullPath = `${dropboxPath}/${fileName}`;
    const response = await fetch(
      "https://content.dropboxapi.com/2/files/upload",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Dropbox-API-Arg": JSON.stringify({
            path: fullPath,
            mode: "add",
            autorename: true,
          }),
          "Content-Type": "application/octet-stream",
        },
        body: fileContent,
      }
    );

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    return { success: true, path: fullPath };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * List files in a client's Dropbox folder.
 */
export async function listFiles(
  dropboxPath: string
): Promise<{ success: boolean; files?: string[]; error?: string }> {
  const accessToken = process.env.DROPBOX_ACCESS_TOKEN;
  if (!accessToken) {
    return {
      success: false,
      error: "Dropbox not configured. Set DROPBOX_ACCESS_TOKEN in .env",
    };
  }

  try {
    const response = await fetch(
      "https://api.dropboxapi.com/2/files/list_folder",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          path: dropboxPath,
          recursive: true,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`List failed: ${response.statusText}`);
    }

    const data = await response.json();
    const files = data.entries
      .filter((e: { ".tag": string }) => e[".tag"] === "file")
      .map((e: { path_display: string }) => e.path_display);

    return { success: true, files };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
