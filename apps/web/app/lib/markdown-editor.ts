import { history } from '@milkdown/plugin-history'
import { listener } from '@milkdown/plugin-listener'
import { upload } from '@milkdown/plugin-upload'
import {
  bulletListAttr,
  bulletListKeymap,
  bulletListSchema,
  docSchema,
  emphasisAttr,
  emphasisKeymap,
  emphasisSchema,
  emphasisStarInputRule,
  emphasisUnderscoreInputRule,
  hardbreakAttr,
  hardbreakClearMarkPlugin,
  hardbreakFilterNodes,
  hardbreakFilterPlugin,
  hardbreakKeymap,
  hardbreakSchema,
  imageAttr,
  imageSchema,
  inlineNodesCursorPlugin,
  insertHardbreakCommand,
  insertImageCommand,
  liftFirstListItemCommand,
  liftListItemCommand,
  linkAttr,
  linkSchema,
  listItemAttr,
  listItemKeymap,
  listItemSchema,
  orderedListAttr,
  orderedListKeymap,
  orderedListSchema,
  paragraphAttr,
  paragraphSchema,
  remarkPlugins,
  remarkUnsupportedPlugin,
  removeLinkCommand,
  setLinkCommand,
  sinkListItemCommand,
  splitListItemCommand,
  strongAttr,
  strongInputRule,
  strongKeymap,
  strongSchema,
  syncListOrderPlugin,
  textSchema,
  toggleBulletListCommand,
  toggleEmphasisCommand,
  toggleOrderedListCommand,
  toggleStrongCommand,
  wrapInBulletListCommand,
  wrapInBulletListInputRule,
  wrapInOrderedListCommand,
  wrapInOrderedListInputRule
} from '@milkdown/preset-commonmark'
import {
  strikethroughAttr,
  strikethroughInputRule,
  strikethroughKeymap,
  strikethroughSchema,
  toggleStrikethroughCommand
} from '@milkdown/preset-gfm'
import { $remark } from '@milkdown/utils'
import { gfmStrikethroughFromMarkdown, gfmStrikethroughToMarkdown } from 'mdast-util-gfm-strikethrough'
import { gfmStrikethrough } from 'micromark-extension-gfm-strikethrough'

/**
 * Reads and writes ~~strikethrough~~. The GFM preset's own remark plugin also
 * turns on tables, task lists and automatic links, which Junto doesn't use.
 */
const remarkStrikethrough = $remark('remarkStrikethrough', () => function () {
  const data = this.data() as Record<string, unknown[] | undefined>
  const add = (key: string, extension: unknown) => { data[key] = [...data[key] ?? [], extension] }
  add('micromarkExtensions', gfmStrikethrough())
  add('fromMarkdownExtensions', gfmStrikethroughFromMarkdown())
  add('toMarkdownExtensions', gfmStrikethroughToMarkdown())
})

/**
 * The parts of Milkdown's presets that Junto uses: paragraphs and lists with
 * bold, italic, strikethrough, links and images. Any other Markdown stays as
 * plain text.
 */
export const markdownEditorPlugins = [
  docSchema,
  paragraphAttr, paragraphSchema,
  hardbreakAttr, hardbreakSchema, insertHardbreakCommand, hardbreakKeymap,
  hardbreakClearMarkPlugin, hardbreakFilterNodes, hardbreakFilterPlugin,
  textSchema,

  strongAttr, strongSchema, toggleStrongCommand, strongInputRule, strongKeymap,
  emphasisAttr, emphasisSchema, toggleEmphasisCommand, emphasisStarInputRule, emphasisUnderscoreInputRule, emphasisKeymap,
  strikethroughAttr, strikethroughSchema, toggleStrikethroughCommand, strikethroughInputRule, strikethroughKeymap,
  linkAttr, linkSchema, setLinkCommand, removeLinkCommand,
  imageAttr, imageSchema, insertImageCommand, inlineNodesCursorPlugin,

  bulletListAttr, bulletListSchema, toggleBulletListCommand, wrapInBulletListCommand, wrapInBulletListInputRule, bulletListKeymap,
  orderedListAttr, orderedListSchema, toggleOrderedListCommand, wrapInOrderedListCommand, wrapInOrderedListInputRule, orderedListKeymap,
  listItemAttr, listItemSchema, splitListItemCommand, sinkListItemCommand, liftListItemCommand, liftFirstListItemCommand, listItemKeymap,
  syncListOrderPlugin,

  ...remarkPlugins,
  remarkStrikethrough,
  // Has to come after the other remark plugins
  remarkUnsupportedPlugin,

  history,
  listener,
  upload
].flat()

/** Styles for the element the editor is in. */
export const markdownClass = '[&_a]:underline [&_a]:underline-offset-4 [&_img]:inline-block [&_img]:max-h-96 [&_img]:max-w-full [&_img]:rounded-md [&_img.ProseMirror-selectednode]:outline-2 [&_img.ProseMirror-selectednode]:outline-ring [&_.ProseMirror>*+*]:mt-3 [&_li_p+p]:mt-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6'
