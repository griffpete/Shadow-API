/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "shadowapi",
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: ["production"].includes(input?.stage),
      home: "aws",
    };
  },
  async run() {
    const table = new sst.aws.Dynamo(`table`, {
      fields: {
        pk: "string",
        sk: "string"
      },
      primaryIndex: {
        hashKey: "pk",
        rangeKey: "sk"
      }
    })

    const websocket = new sst.aws.ApiGatewayWebSocket(`ws`, {
      link: [table]
    })

    websocket.route("$connect", {
      handler: "src/functions/ws.handler",
      link: [websocket]
    });
    websocket.route("$disconnect", {
      handler: "src/functions/ws.handler",
      link: [websocket]
    });
    websocket.route("$default", {
      handler: "src/functions/ws.handler",
      link: [websocket]
    });
    websocket.route("sendMessage", {
      handler: "src/functions/ws.handler",
      link: [websocket]
    });

    const api = new sst.aws.ApiGatewayV2(`${$app.stage}-api`, {
      cors: {
        allowOrigins: ["*"],
        allowMethods: ["GET", "POST", "PUT", "DELETE"],
        allowHeaders: ["Content-Type", "Authorization"],
      },
      link: [table, websocket]
    })

    api.route("ANY /test", {
      handler: "src/functions/test.handler",
    });


  },
});
