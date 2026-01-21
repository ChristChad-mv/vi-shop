# a2ui_schema.py

A2UI_SCHEMA = r'''
{
  "title": "A2UI Message Schema",
  "description": "Describes a JSON payload for an A2UI (Agent to UI) message.",
  "type": "object",
  "properties": {
    "beginRendering": {
      "type": "object",
      "properties": {
        "surfaceId": { "type": "string" },
        "root": { "type": "string" },
        "styles": {
          "type": "object",
          "properties": {
            "font": { "type": "string" },
            "primaryColor": { "type": "string", "pattern": "^#[0-9a-fA-F]{6}$" }
          }
        }
      },
      "required": ["root", "surfaceId"]
    },
    "surfaceUpdate": {
      "type": "object",
      "properties": {
        "surfaceId": { "type": "string" },
        "components": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": { "type": "string" },
              "weight": { "type": "number" },
              "component": {
                "type": "object",
                "properties": {
                  "Text": {
                    "type": "object",
                    "properties": {
                      "text": { "type": "object", "properties": { "literalString": { "type": "string" }, "path": { "type": "string" } } },
                      "usageHint": { "type": "string", "enum": ["h1", "h2", "h3", "h4", "h5", "caption", "body"] }
                    }
                  },
                  "Image": {
                    "type": "object",
                    "properties": {
                      "url": { "type": "object", "properties": { "literalString": { "type": "string" }, "path": { "type": "string" } } },
                      "fit": { "type": "string", "enum": ["contain", "cover", "fill", "none", "scale-down"] },
                      "usageHint": { "type": "string", "enum": ["icon", "avatar", "smallFeature", "mediumFeature", "largeFeature", "header"] }
                    }
                  },
                  "Row": {
                    "type": "object",
                    "properties": {
                      "children": { "type": "object", "properties": { "explicitList": { "type": "array", "items": { "type": "string" } } } },
                      "distribution": { "type": "string", "enum": ["center", "end", "spaceAround", "spaceBetween", "spaceEvenly", "start"] }
                    }
                  },
                  "Column": {
                    "type": "object",
                    "properties": {
                      "children": { "type": "object", "properties": { "explicitList": { "type": "array", "items": { "type": "string" } } } },
                      "distribution": { "type": "string", "enum": ["start", "center", "end", "spaceBetween", "spaceAround", "spaceEvenly"] }
                    }
                  },
                  "Card": {
                    "type": "object",
                    "properties": { "child": { "type": "string" } }
                  },
                  "Button": {
                    "type": "object",
                    "properties": {
                      "child": { "type": "string" },
                      "primary": { "type": "boolean" },
                      "action": {
                        "type": "object",
                        "properties": {
                          "name": { "type": "string" },
                          "context": { "type": "array", "items": { "type": "object", "properties": { "key": { "type": "string" }, "value": { "type": "object" } } } }
                        }
                      }
                    }
                  },
                  "TextField": {
                    "type": "object",
                    "properties": {
                      "label": { "type": "object", "properties": { "literalString": { "type": "string" } } },
                      "text": { "type": "object", "properties": { "path": { "type": "string" } } }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "dataModelUpdate": {
      "type": "object",
      "properties": {
        "surfaceId": { "type": "string" },
        "contents": {
            "type": "array",
            "items": { "type": "object", "properties": { "key": { "type": "string" }, "valueString": { "type": "string" } } }
        }
      }
    }
  }
}
'''
