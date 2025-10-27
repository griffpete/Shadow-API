import { Resource } from "sst";
import AWS from "aws-sdk";

const apig = new AWS.ApiGatewayManagementApi({ endpoint: Resource.ws.url?.replace(/^wss:\/\//, "") });

export async function handler(event: APIGatewayProxyEvent) {
  const { connectionId, routeKey } = event.requestContext;
  // const { message } = JSON.parse(event?.body);

  console.log(Resource.ws.url);

  if (routeKey === "$connect") {
    // await connect(connectionId);
    console.log(`Connected: ${connectionId}`);
  } else if (routeKey === "$disconnect") {
    // await disconnect(connectionId);
    console.log(`disconnect: ${connectionId}`);
  } else if (routeKey === "$default") {
    // await sendMessage(connectionId, message);
    // console.log(`Defualt: ${message}`);
    await apig.postToConnection({ ConnectionId: connectionId, Data: "Default twice message" }).promise();
  } else if (routeKey === "sendMessage") {
    // await sendMessage(connectionId, message);
    console.log(`Send Message: ${connectionId}`);
  }
  return {
    statusCode: 200,
    body: JSON.stringify({ message: "OK" }),
  };
}
