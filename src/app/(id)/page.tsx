import { pageMetadata } from "@/app/shell";
import { Home } from "@/components/pages/home";
import { copy } from "@/content/objects";

export const metadata = pageMetadata("id", "home", copy.title, copy.description);
export default Home;
