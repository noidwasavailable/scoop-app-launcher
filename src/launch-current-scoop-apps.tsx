import { ActionPanel, Action, Icon, List } from "@raycast/api";
import { runPowerShellScript, useFrecencySorting, usePromise } from "@raycast/utils";
import fs from "fs";
import path from "path";

type AppEntry = {
    app: string;
    exe: string;
};

const getCurrentUserHome = async () => {
    const script = `
$home = [Environment]::GetFolderPath("UserProfile")
Write-Output $home
`;
    return (await runPowerShellScript(script)).trim();
};

const getCurrentScoopApps = (userHome: string): AppEntry[] => {
    const scoopPath = path.join(userHome, "scoop", "apps");

    if (!fs.existsSync(scoopPath)) return [];

    const appDirs = fs.readdirSync(scoopPath, { withFileTypes: true }).filter((dirent) => dirent.isDirectory());

    return appDirs.flatMap((dirent) => {
        const executableDir = path.join(scoopPath, dirent.name, "current");
        if (!fs.existsSync(executableDir)) return [];

        const exe = fs.readdirSync(executableDir).find((file) => file.toLowerCase().endsWith(".exe"));
        if (!exe) return [];

        return [
            {
                app: dirent.name,
                exe: path.join(executableDir, exe),
            },
        ];
    });
};

const launchApp = async (app: string, userHome: string) => {
    const psHome = userHome.replace(/\\/g, "\\\\");

    const launchScript = `
$home = "${psHome}"
$env:USERPROFILE = $home
$env:HOMEDRIVE = "C:"
$env:HOMEPATH = $home.Substring(2)
$env:LOCALAPPDATA = Join-Path $home "AppData\\Local"
$env:APPDATA = Join-Path $home "AppData\\Roaming"
Start-Process "${app.replace(/\\/g, "\\\\")}"
`;

    await runPowerShellScript(launchScript);
};

export default function Command() {
    const { data: userHome, isLoading: userLoading } = usePromise(getCurrentUserHome, []);

    const apps = userHome ? getCurrentScoopApps(userHome) : [];
    const { data, visitItem, resetRanking } = useFrecencySorting(apps, {
        key: (app) => app.app,
    });

    if (userLoading || !userHome) {
        return <List isLoading />;
    }

    return (
        <List isLoading={!data}>
            {data.map((app) => (
                <List.Item
                    key={app.app}
                    title={app.app}
                    actions={
                        <ActionPanel>
                            <Action
                                title="Launch"
                                onAction={() => {
                                    visitItem(app);
                                    void launchApp(app.exe, userHome);
                                }}
                                autoFocus
                            />
                            <Action
                                title="Reset Ranking"
                                icon={Icon.ArrowCounterClockwise}
                                onAction={() => resetRanking(app)}
                            />
                        </ActionPanel>
                    }
                />
            ))}
        </List>
    );
}
