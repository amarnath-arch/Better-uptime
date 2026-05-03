import { addMessageToStreamBulk } from "redisstream";
import prisma from "store";

async function main() {
  const websites = await prisma.website.findMany({
    select: {
      id: true,
      url: true,
    },
  });

  // pushing them onto the stream event queue
  await addMessageToStreamBulk(
    websites.map((website) => {
      return {
        id: website.id.toString(),
        url: website.url,
      };
    }),
  );

  console.log("messages added");
}

setInterval(() => {
  main();
}, 3000 * 60);

main();
