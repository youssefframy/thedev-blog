// Global motion setup: runs once on the client before the first page initializes.
import { setupHome } from './home';
import { setupArticle } from './article';

export function setupMotion() {
  setupHome();
  setupArticle();
}
