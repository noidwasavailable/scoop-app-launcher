import { ActionPanel, Action, Icon, List } from "@raycast/api";
import { runPowerShellScript, useFrecencySorting } from "@raycast/utils";
import fs from "fs"


const ITEMS = Array.from(Array(3).keys()).map((key) => {
  return {
    id: key,
    icon: Icon.Bird,
    title: "Title " + key,
    subtitle: "Subtitle",
    accessory: "Accessory",
  };
});

const getCurrentScoopApps = () => {
  const scoopPath = `C:/Users/jeun1/scoop/apps/`
  const appDirs = fs.readdirSync(scoopPath)
  const executables = appDirs.map((dir) => {
    const executableDir = `${scoopPath}${dir}/current`
    // find `.exe` file
    const exe = fs.readdirSync(executableDir).find((file) => file.endsWith(".exe"))
    return {
      app: dir,
      exe: `${executableDir}/${exe}`,
    }
  })

  return executables
}

const launchApp = (app: string) => {
  const launchScript = `Start-Process "${app}"`
  runPowerShellScript(launchScript)
}

export default function Command() {
  const apps = getCurrentScoopApps()
  const { data, visitItem, resetRanking } = useFrecencySorting(apps, {
    key: (app) => app.app,
  })
  return (
    <List>
      {data.map((app) => (
        <List.Item
          key={app.app}
          title={app.app}
          actions={
            <ActionPanel>
              <Action title="Launch" onAction={() => {
                visitItem(app)
                launchApp(app.exe)
              }} autoFocus />
              <Action title="Reset Ranking" icon={Icon.ArrowCounterClockwise} onAction={() => resetRanking(app)} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
