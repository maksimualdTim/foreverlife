import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve('src');
const locales = ['ru', 'uz', 'kk'];
function flatten(value, prefix = '') {
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, item]) => {
      const full = prefix ? `${prefix}.${key}` : key;
      return typeof item === 'string'
        ? [[full, item]]
        : Object.entries(flatten(item, full));
    }),
  );
}
const dictionaries = Object.fromEntries(
  locales.map((locale) => [
    locale,
    flatten(
      Object.assign(
        {},
        ...fs
          .readdirSync(path.join(root, `i18n/locales/${locale}`))
          .filter((file) => file.endsWith('.json'))
          .sort()
          .map((file) =>
            JSON.parse(
              fs.readFileSync(
                path.join(root, `i18n/locales/${locale}/${file}`),
                'utf8',
              ),
            ),
          ),
      ),
    ),
  ]),
);
const errors = [];
for (const locale of locales) {
  const owners = new Map();
  for (const file of fs.readdirSync(
    path.join(root, `i18n/locales/${locale}`),
  )) {
    if (!file.endsWith('.json')) continue;
    const section = JSON.parse(
      fs.readFileSync(
        path.join(root, `i18n/locales/${locale}/${file}`),
        'utf8',
      ),
    );
    for (const key of Object.keys(section)) {
      if (owners.has(key))
        errors.push(
          `${locale}: top-level key ${key} is defined in both ${owners.get(key)} and ${file}`,
        );
      owners.set(key, file);
    }
  }
}
const canonical = new Set(Object.keys(dictionaries.ru));
const tokens = (value) =>
  [...value.matchAll(/\{\{(\w+)\}\}/g)]
    .map((match) => match[1])
    .sort()
    .join(',');
for (const locale of locales) {
  const dictionary = dictionaries[locale];
  for (const key of new Set([...canonical, ...Object.keys(dictionary)])) {
    if (!canonical.has(key) || !dictionary[key])
      errors.push(`${locale}: missing or unexpected ${key}`);
    else if (tokens(dictionary[key]) !== tokens(dictionaries.ru[key]))
      errors.push(`${locale}: interpolation differs for ${key}`);
    if (/(?<![{$])\{\w+\}(?!\})/.test(dictionary[key] ?? ''))
      errors.push(`${locale}: invalid interpolation in ${key}`);
  }
}
function walk(directory) {
  return fs
    .readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory()
        ? walk(path.join(directory, entry.name))
        : [path.join(directory, entry.name)],
    );
}
for (const file of walk(root).filter((file) => /\.tsx?$/.test(file))) {
  const source = fs.readFileSync(file, 'utf8');
  const prefixes = [...source.matchAll(/keyPrefix:\s*'([^']+)'/g)].map(
    (match) => match[1],
  );
  for (const match of source.matchAll(
    /\b((?:i18n|translations)\.)?t\(\s*'([^']+)'/g,
  )) {
    const key = match[2];
    const candidates = match[1]
      ? [key]
      : [key, ...prefixes.map((prefix) => `${prefix}.${key}`)];
    if (!candidates.some((candidate) => canonical.has(candidate)))
      errors.push(`${path.relative(root, file)}: undefined ${key}`);
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else
  console.log(
    `Translation audit passed: ${canonical.size} keys in each locale; literal references and interpolation match.`,
  );
