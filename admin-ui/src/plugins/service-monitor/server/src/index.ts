import controller from "./controllers";
import routes from "./routes";

export default {
  register() {},
  bootstrap() {},
  destroy() {},
  controllers: {
    serviceMonitor: controller,
  },
  routes: {
    "service-monitor": {
      type: "content-api",
      routes,
    },
  },
};
