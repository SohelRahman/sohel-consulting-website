# Development Storage Policy

## Fundamental Rule

On the Windows development workstation, use the **D: drive for caches and development-related temporary data by default**. Avoid consuming space on the C: drive when a supported relocation is available.

## Preferred Cache Location

Use this directory as the default root for development caches:

```text
D:\DevelopmentCache\
```

Keep individual tools in dedicated subdirectories, for example:

- `D:\DevelopmentCache\pnpm-store\`
- `D:\DevelopmentCache\npm\`
- Other package-manager, compiler, build, and tool caches in clearly named folders.

## Scope

Apply this rule to relocatable data such as:

- pnpm, npm, and other package-manager caches or stores.
- Node.js and other development-tool caches.
- Build caches and temporary build output.
- Downloaded dependency archives and other development downloads.
- Temporary files created by development workflows.

## Safety and Implementation Requirements

1. Configure each tool to use D: before it creates or repopulates a cache, where the tool supports this.
2. Check the tool's effective cache/store path after changing its configuration.
3. Verify that existing data has been copied correctly and that the tool works from the new location before removing the old cache.
4. Prefer application-supported cache relocation and cleanup methods.
5. Do not move or delete source repositories, required application data, credentials, browser profiles, Windows system files, or other essential data under this cache policy.
6. Do not assume that changing a cache setting automatically moves existing data.
7. If a tool cannot safely use D:, document the exception and keep its required files intact.

## Operating Principle

**D: is the default location for development caches; C: should be reserved for Windows, installed applications, and data that must remain on the system drive.** This is a workstation storage policy, not a requirement to move every project or application file.
