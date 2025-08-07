import { useState } from "react";
import { Block } from "@/types/block.type";

export function useBlockStore() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [navTitle, setNavTitle] = useState<string>("");

  const addBlock = (block: Block) => setBlocks([...blocks, block]);
  const updateBlock = (index: number, newProps: any) => {
    const updated = [...blocks];
    updated[index] = {
      ...updated[index],
      props: { ...updated[index].props, ...newProps },
    };
    setBlocks(updated);
  };
  const removeBlock = (index: number) =>
    setBlocks(blocks.filter((_, i) => i !== index));

  return {
    blocks,
    setBlocks,
    addBlock,
    updateBlock,
    removeBlock,
    navTitle,
    setNavTitle,
  };
}
