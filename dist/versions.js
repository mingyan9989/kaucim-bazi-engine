/** What produced a result. The dependency versions are the exact ones pinned in package.json. */
export function engineVersions(rules) {
    return {
        rules,
        package: "0.1.0",
        calendar_library: "lunar-typescript 1.8.6",
        tzdata: process.versions.tz ?? "unknown",
        icu: process.versions.icu ?? "unknown",
        node: process.versions.node,
    };
}
