/** What produced a result. The dependency versions are the exact ones pinned in package.json. */
export declare function engineVersions(rules: string): {
    rules: string;
    package: string;
    calendar_library: string;
    tzdata: string;
    icu: string;
    node: string;
};
