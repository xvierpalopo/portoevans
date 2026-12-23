import { pageMetadata } from "@/app/shell";
import { Home } from "@/components/pages/home";
import { copy } from "@/content/objects";

export const metadata = pageMetadata("en", "home", copy.title, copy.description);
export default Home;
