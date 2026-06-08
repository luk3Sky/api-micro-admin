import { PLUGIN_ID } from "./pluginId";

export default {
  register(app: any) {
    app.addMenuLink({
      to: PLUGIN_ID,
      icon: () => "⚙",
      intlLabel: {
        id: `${PLUGIN_ID}.plugin.name`,
        defaultMessage: "Service Monitor",
      },
      Component: () =>
        import("./pages/App").then((mod) => ({ default: mod.App })),
    });

    app.registerPlugin({
      id: PLUGIN_ID,
      name: "Service Monitor",
      isReady: true,
    });
  },
  bootstrap() {},
};
