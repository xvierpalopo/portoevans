import { pageMetadata } from "@/app/shell";
import { ArenaPage } from "@/components/pages/arena";
import { arena as words } from "@/content/arena";

export const metadata = pageMetadata("id", "arena", words.tab, words.lead);
export default ArenaPage;
