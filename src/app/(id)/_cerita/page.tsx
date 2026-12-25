import { pageMetadata } from "@/app/shell";
import { StoryPage } from "@/components/pages/story";
import { story as words } from "@/content/story";

export const metadata = pageMetadata("id", "story", words.tab, words.lead);
export default StoryPage;
