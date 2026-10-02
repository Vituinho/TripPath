import * as seed from "../src/data/seed-catalog";
import { installCatalog } from "../src/data/travel-core";
import { installRichCatalog } from "../src/data/travel";
Object.assign(process.env, { NODE_ENV: "test" });
installCatalog(seed);
installRichCatalog(seed);
