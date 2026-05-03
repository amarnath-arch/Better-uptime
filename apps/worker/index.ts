import axios from "axios";
import { acknowledgeStreamBulk, pull_elements } from "redisstream";
import prisma from "store";

const region_id = process.env.REGION_ID!;
const worker_id = process.env.WORKER_ID!;

async function main() {
  // while (true) {
  // pull all the elements from redis stream
  const messages = await pull_elements(worker_id, region_id);
  console.log("mesasges pulled");
  console.log(messages);

  if (!messages) {
    return;
  }

  const region = await prisma.region.findFirst({
    where: {
      name: region_id,
    },
  });

  if (!region) {
    return;
  }

  let promises = messages.map(async ({ id, message }) => {
    return new Promise<void>(async (resolve, reject) => {
      const websiteId = message.id;
      try {
        const startingTime = Date.now();
        axios
          .get(message.url)
          .then(async () => {
            const endingTime = Date.now();
            await prisma.websiteTick.create({
              data: {
                response_time_ms: endingTime - startingTime,
                status: "Up",
                website_id: Number(websiteId),
                region_id: region?.id,
              },
            });
          })
          .catch(async () => {
            await prisma.websiteTick.create({
              data: {
                response_time_ms: 0,
                status: "Down",
                website_id: Number(websiteId),
                region_id: region?.id,
              },
            });
          });
        resolve();
      } catch (e) {
        reject();
      }
    });
  });

  await Promise.all(promises);

  await acknowledgeStreamBulk(
    region_id,
    messages.map(({ id }) => id),
  );
  // }
}

main();
