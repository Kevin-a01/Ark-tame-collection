// Use the wiki's actual image filename (not the display name), including
// the variant. Images are externally hosted rather than copied into the repo.
export const pictureUrl = creature =>
  'https://ark.wiki.gg/images/' + encodeURIComponent(creature.imageFile.replaceAll(' ', '_'));
export const pictureSource = creature =>
  'https://ark.wiki.gg/wiki/File:' + encodeURIComponent(creature.imageFile.replaceAll(' ', '_'));
