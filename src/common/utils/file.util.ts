import { mkdir, writeFile } from 'fs/promises';
import { join } from 'path';

const DIRECTORY = join(process.cwd(), 'storage');

export async function saveFile(
  directory: string,
  filename: string,
  content: string | Buffer,
) {
  const path = join(DIRECTORY, directory);

  await mkdir(path, { recursive: true });

  const filepath = join(path, filename);

  await writeFile(filepath, content);

  return filepath;
}