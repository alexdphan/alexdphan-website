// Browser entry for the home page: hydrates the one interactive component.
import { hydrate } from "preact/compat";

import InteractiveBio from "@/components/InteractiveBio";

const root = document.getElementById("bio");
if (root) hydrate(<InteractiveBio />, root);
