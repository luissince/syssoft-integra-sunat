import * as AdmZipNS from 'adm-zip';

// Fix del import (por si tienes el error "is not a constructor")
const AdmZip = (AdmZipNS as any).default || AdmZipNS;
/**
 * Crea un ZIP con un archivo dentro.
 * Equivalente a createZip($fileoutput, $fileinput, $filename) de PHP.
 */
export function createZip(
    fileOutput: string, // ruta del ZIP a crear
    fileInput: string,  // ruta del archivo a comprimir
    fileName: string,   // nombre que tendrá dentro del ZIP
): void {
    const zip = new AdmZip();

    // addLocalFile(rutaEnDisco, nombreDentroDelZip)
    zip.addLocalFile(fileInput, '', fileName);

    zip.writeZip(fileOutput);
}

/**
 * Comprime un XML (string) en un ZIP (Buffer), todo en memoria.
 */
export function zipXmlInMemory(xmlContent: string, fileName: string): Buffer {
    const zip = new AdmZip();
    zip.addFile(fileName, Buffer.from(xmlContent, 'utf8'));
    return zip.toBuffer(); // Buffer del ZIP
}