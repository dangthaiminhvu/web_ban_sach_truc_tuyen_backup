import { Grid } from "@mui/material";
import PostCard from "../PostCard/PostCard";


type BlogItem = {
  id: number;
  title: string;
  author: string | null;
  desc: string;
  img: string;
  date?: string;
};

type Props = { items: BlogItem[] };

export default function BlogCardGrid({ items }: Props) {
  return (
    <Grid container spacing={4}>
      {items.map((item) => (
        <Grid size={{ xs: 12, sm: 6, md: 6 }} key={item.id}>
          <PostCard
            imageUrl={item.img}
            title={item.title}
            author={item.author ?? "(không có)"}
            content={item.desc}
            date={item.date ?? "(không có)"}
          />
        </Grid>
      ))}
    </Grid>
  );
}
