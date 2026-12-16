import { init } from "./store";
init()
  .catch(() => alert("Local storage is unavailable. Changes may not persist."))
  .then(() => import("./main"));
