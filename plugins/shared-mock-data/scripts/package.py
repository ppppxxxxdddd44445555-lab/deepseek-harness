"""Package shared-data consumers and update only their existing builtin catalog entries."""
import hashlib
import json
from pathlib import Path
import tarfile
import tempfile

repository = Path(__file__).resolve().parents[3]
outputs = {}
for folder in ['data-access', 'shared-mock-data', 'amazon-ads-workbench', 'content-studio', 'creator-workbench']:
    root = repository / 'plugins' / folder
    manifest = json.loads((root / 'package.json').read_text(encoding='utf-8'))
    output = repository / 'plugins' / (manifest['name'].lstrip('@').replace('/', '-') + '-' + manifest['version'] + '.tgz')
    files = {root / 'package.json'}
    for pattern in manifest['files']:
        for path in root.glob(pattern):
            if path.is_file():
                files.add(path)
            elif path.is_dir():
                files.update(child for child in path.rglob('*') if child.is_file())
    for file in files:
        if not file.resolve().is_relative_to(root.resolve()):
            raise ValueError('Packaged file escapes plugin directory')
    if not output.exists():
        with tempfile.NamedTemporaryFile(dir=output.parent, suffix='.tgz.tmp', delete=False) as temporary:
            temporary_path = Path(temporary.name)
        try:
            with tarfile.open(temporary_path, 'w:gz') as archive:
                for file in sorted(files):
                    archive.add(file, arcname='package/' + file.relative_to(root).as_posix(), recursive=False)
            temporary_path.rename(output)
        finally:
            temporary_path.unlink(missing_ok=True)
    with tarfile.open(output, 'r:gz') as archive:
        packed = {entry.name: archive.extractfile(entry).read() for entry in archive.getmembers() if entry.isfile()}
    for file in files:
        key = 'package/' + file.relative_to(root).as_posix()
        if packed.get(key) != file.read_bytes():
            raise ValueError('Existing package differs from source; bump the plugin version: ' + str(output))
    outputs[manifest['name']] = output.relative_to(repository).as_posix()
    print(output.name)

outputs['@local/dsh-erp'] = 'plugins/local-dsh-erp-1.0.1-olda.6+dsh.0.3.0-beta.1.tgz'
catalog_path = repository / 'plugins/builtin-web.json'
catalog = json.loads(catalog_path.read_text(encoding='utf-8'))
for row in catalog['packages']:
    if row['name'] in ['@local/dsh-erp', '@local/dsh-amazon-ads-workbench', '@oldaai/dsh-content-studio']:
        path = repository / outputs[row['name']]
        row['path'] = path.relative_to(repository).as_posix()
        row['sha256'] = hashlib.sha256(path.read_bytes()).hexdigest()
        with tarfile.open(path, 'r:gz') as archive:
            row['version'] = json.load(archive.extractfile('package/package.json'))['version']
catalog_path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
(repository / '.dsh-build/shared-mock-install.json').write_text(json.dumps(outputs, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
