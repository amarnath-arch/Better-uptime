import { createClient } from "redis";

const client = await createClient()
  .on("error", (err) => console.log("Redis Client Error", err))
  .connect();

type Website = {
  id: string;
  url: string;
};

type MessageType = {
  id: string;
  message: {
    id: string;
    url: string;
  };
};

export async function addMessageToStream(website_info: Website) {
  await client.xAdd("betteruptime:websites", "*", website_info);
}

export async function addMessageToStreamBulk(website_info: Website[]) {
  const pipeline = client.multi();

  for (const website of website_info) {
    pipeline.xAdd("betteruptime:websites", "*", website);
  }

  await pipeline.exec();
}

export const groupExists = async (groupName: string): Promise<boolean> => {
  const groups = await client.xInfoGroups("betteruptime:websites");
  return groups.some((group) => group.name === groupName);
};

export const createGroup = async (region_id: string) => {
  try {
    const groupExisting = await groupExists(region_id);
    console.log(groupExisting);
    if (groupExisting) {
      return;
    }

    await client.xGroupCreate("betteruptime:websites", region_id, "$");
    console.log("Group created");
  } catch (err: any) {
    if (err.message.includes("BUSYGROUP")) {
      console.log("Group already exists"); // safe to ignore
    } else {
      throw err;
    }
  }
};

export async function pull_elements(
  worker_id: string,
  region_id: string,
): Promise<MessageType[] | undefined> {
  await createGroup(region_id);

  const res = await client.xReadGroup(
    region_id,
    worker_id,
    {
      key: "betteruptime:websites",
      id: ">",
    },
    {
      COUNT: 10,
    },
  );

  console.log(res);

  if (!res) {
    return undefined;
  }

  //@ts-ignore
  console.log(res[0].messages);
  //@ts-ignore
  // console.log(res.messages.message);

  const messages: MessageType[] = res[0].messages;

  return messages;
}

async function acknowledgeStream(groupName: string, eventId: string) {
  await client.xAck("betteruptime:websites", groupName, eventId);
}

export async function acknowledgeStreamBulk(
  groupName: string,
  eventIds: string[],
) {
  eventIds.map((eventId) => acknowledgeStream(groupName, eventId));
}
