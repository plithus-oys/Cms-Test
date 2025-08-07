export const BLOCK_TEMPLATES = [
  {
    type: "HeroBanner",
    props: {
      title: "제목을 입력하세요",
      subtitle: "부제목을 입력하세요",
      backgroundColor: "#f5f5f5",
    },
  },
  {
    type: "TextBlock",
    props: {
      text: "여기에 텍스트를 입력하세요.",
      align: "center",
      fontSize: "16px",
    },
  },
  {
    type: "ImageBlock",
    props: {
      url: "https://via.placeholder.com/600x200",
      alt: "설명 텍스트",
    },
  },
];
