export type BlockType = "HeroBanner" | "TextBlock" | "ImageBlock";

export interface Block {
  type: BlockType;
  props: Record<string, any>;
}
