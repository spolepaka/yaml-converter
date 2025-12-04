import yaml from "js-yaml";

export type OutputFormat = "flat" | "indented" | "raw";

function flattenYaml(data: unknown, prefix = ""): string[] {
  const lines: string[] = [];

  if (data === null || data === undefined) {
    if (prefix) {
      lines.push(`${prefix}: null`);
    }
    return lines;
  }

  if (typeof data === "object" && !Array.isArray(data)) {
    const obj = data as Record<string, unknown>;
    for (const key of Object.keys(obj)) {
      const value = obj[key];
      const newPrefix = prefix ? `${prefix}.${key}` : key;
      if (typeof value === "object" && value !== null) {
        lines.push(...flattenYaml(value, newPrefix));
      } else {
        lines.push(`${newPrefix}: ${value}`);
      }
    }
  } else if (Array.isArray(data)) {
    data.forEach((item, index) => {
      const newPrefix = `${prefix}[${index}]`;
      if (typeof item === "object" && item !== null) {
        lines.push(...flattenYaml(item, newPrefix));
      } else {
        lines.push(`${newPrefix}: ${item}`);
      }
    });
  } else {
    lines.push(prefix ? `${prefix}: ${data}` : String(data));
  }

  return lines;
}

function indentedOutput(data: unknown, indent = 0): string[] {
  const lines: string[] = [];
  const spaces = "  ".repeat(indent);

  if (data === null || data === undefined) {
    return ["null"];
  }

  if (typeof data === "object" && !Array.isArray(data)) {
    const obj = data as Record<string, unknown>;
    for (const key of Object.keys(obj)) {
      const value = obj[key];
      if (typeof value === "object" && value !== null) {
        lines.push(`${spaces}${key}:`);
        lines.push(...indentedOutput(value, indent + 1));
      } else {
        lines.push(`${spaces}${key}: ${value}`);
      }
    }
  } else if (Array.isArray(data)) {
    data.forEach((item, index) => {
      if (typeof item === "object" && item !== null) {
        lines.push(`${spaces}[${index}]:`);
        lines.push(...indentedOutput(item, indent + 1));
      } else {
        lines.push(`${spaces}[${index}]: ${item}`);
      }
    });
  } else {
    lines.push(`${spaces}${data}`);
  }

  return lines;
}

function rawOutput(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

export function convertYamlToTxt(
  yamlContent: string,
  format: OutputFormat = "flat"
): { success: true; output: string } | { success: false; error: string } {
  try {
    if (!yamlContent.trim()) {
      return { success: false, error: "Please enter some YAML content" };
    }

    const parsed = yaml.load(yamlContent);

    let output: string;
    switch (format) {
      case "flat":
        output = flattenYaml(parsed).join("\n");
        break;
      case "indented":
        output = indentedOutput(parsed).join("\n");
        break;
      case "raw":
        output = rawOutput(parsed);
        break;
      default:
        output = flattenYaml(parsed).join("\n");
    }

    return { success: true, output };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid YAML format";
    return { success: false, error: message };
  }
}

export const exampleYaml = `# Example YAML Configuration
server:
  host: localhost
  port: 8080
  ssl:
    enabled: true
    certificate: /path/to/cert.pem

database:
  type: postgresql
  connection:
    host: db.example.com
    port: 5432
    name: myapp_db

users:
  - name: Alice
    role: admin
    permissions:
      - read
      - write
      - delete
  - name: Bob
    role: viewer
    permissions:
      - read

features:
  dark_mode: true
  notifications: enabled
  max_upload_size: 50MB`;

