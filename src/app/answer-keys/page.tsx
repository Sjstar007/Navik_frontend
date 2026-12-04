import { createCategoryHubPage } from '@/lib/create-category-page';

export const dynamic = 'force-dynamic';
const { metadata, Page } = createCategoryHubPage('answer-keys');
export { metadata };
export default Page;
