import { createCategoryHubPage } from '@/lib/create-category-page';

export const dynamic = 'force-dynamic';
const { metadata, Page } = createCategoryHubPage('admit-cards');
export { metadata };
export default Page;
