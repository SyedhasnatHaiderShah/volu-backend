import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';

const YAML_PATH = path.join(__dirname, '../src/modules/identity/roles/roles.yaml');
const OUTPUT_PATH = path.join(__dirname, '../src/modules/identity/roles/roles.generated.ts');

function generate() {
  const fileContents = fs.readFileSync(YAML_PATH, 'utf8');
  const data = yaml.load(fileContents) as any;

  const roles = Object.keys(data.roles);
  const allPermissions = new Set<string>();

  roles.forEach(role => {
    data.roles[role].permissions.forEach((perm: string) => {
      if (perm !== '*') {
        allPermissions.add(perm);
      }
    });
  });

  const tsContent = `// This file is auto-generated from roles.yaml. Do not edit manually.

export type Role =
  | ${roles.map(r => `'${r}'`).join('\n  | ')};

export type Permission =
  | ${Array.from(allPermissions).sort().map(p => `'${p}'`).join('\n  | ')};

export const ROLE_PERMISSIONS: Record<Role, string[]> = ${JSON.stringify(
    Object.fromEntries(
      Object.entries(data.roles).map(([role, detail]: [string, any]) => [
        role,
        detail.permissions,
      ]),
    ),
    null,
    2,
  )};

export const ALL_ROLES: Role[] = ${JSON.stringify(roles)};
`;

  fs.writeFileSync(OUTPUT_PATH, tsContent);
  console.log(`Successfully generated ${OUTPUT_PATH}`);
}

generate();
