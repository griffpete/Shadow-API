import { Resource } from "sst";
import { APIGatewayProxyEvent } from "aws-lambda";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { PutCommand, DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

import AWS from "aws-sdk";

const apig = new AWS.ApiGatewayManagementApi({ endpoint: Resource.ws.url?.replace(/^wss:\/\//, "") });

const dynamoDb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export async function handler(event: APIGatewayProxyEvent) {
  let data, params;

  // Request body is passed in as a JSON encoded string in 'event.body'
  if (event.body) {
    data = JSON.parse(event.body);
    params = {
      TableName: Resource.table.name,
      Item: {
        // The attributes of the item to be created
        pk: "123", // The id of the author
        sk: '123', // A unique uuid
        createdAt: Date.now(), // Current Unix timestamp
        funTimes: "This is a cheeseburger"
      },
    };
  } else {
    return {
      statusCode: 404,
      body: JSON.stringify({ error: true }),
    };
  }

  await apig.postToConnection({ ConnectionId: 'S987AdC7yK4CHRg=', Data: "Hello from test" }).promise();

  try {
    await dynamoDb.send(new PutCommand(params));

    return {
      statusCode: 200,
      body: JSON.stringify(params.Item),
    };
  } catch (error) {
    let message;
    if (error instanceof Error) {
      message = error.message;
    } else {
      message = String(error);
    }
    return {
      statusCode: 500,
      body: JSON.stringify({ error: message }),
    };
  }
}
