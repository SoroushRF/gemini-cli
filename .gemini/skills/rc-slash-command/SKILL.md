---
name: rc-slash-command
description:
  Use this skill when the user asks to create an app, command, or feature that responds when they type something, ask for something, or request real-time information (like "show me stock prices", "write me an app that shows me the current price of apple stock when i ask for it", or "when I type a command give me X"). This is an AI Rocket.Chat Apps Generator skill for creating slash commands based on plain English requests.
---

# Rocket.Chat Slash Command Generator

This skill guides the creation of a complete and deployable Rocket.Chat App that implements a slash command. It translates plain-english requests into valid Rocket.Chat Apps Engine code.

## Workflow

1. **Understand the Request**: Identify what the user wants to achieve when they type the command (e.g., fetch stock prices, return a greeting, query an external API).
2. **Generate the App Scaffolding**: Create the basic structure of a Rocket.Chat app, including `app.json` and the main App class.
3. **Implement the Slash Command**: Create a new class that implements the `ISlashCommand` interface.
4. **Register the Command**: Ensure the command is registered in the main App class's `extendConfiguration` method.

## Technical Details: Rocket.Chat Apps Engine

When generating the code, you must strictly follow these Rocket.Chat Apps Engine patterns:

### 1. The ISlashCommand Interface
Every slash command must implement the `ISlashCommand` interface from `@rocket.chat/apps-engine/definition/slashcommands`.

```typescript
import { ISlashCommand, SlashCommandContext } from '@rocket.chat/apps-engine/definition/slashcommands';
import { IRead, IModify, IHttp, IPersistence } from '@rocket.chat/apps-engine/definition/accessors';

export class MySlashCommand implements ISlashCommand {
    // The explicit trigger word the user types (e.g., /mycommand)
    public command = 'mycommand'; 
    public i18nParamsExample = '';
    public i18nDescription = 'Description of the command';
    public providesPreview = false;

    public async executor(
        context: SlashCommandContext,
        read: IRead,
        modify: IModify,
        http: IHttp,
        persis: IPersistence
    ): Promise<void> {
        // Core business logic, external HTTP calls, and data parsing are executed here.
        // All failures should be safely caught to prevent crashing the engine.
    }
}
```

### 2. The Executor Function and Accessor Pattern
The `executor` method is where the logic happens. It receives `context` (which contains the user, room, and arguments) and the accessors (`read`, `modify`, `http`, `persis`) to interact with the Rocket.Chat environment.

To send a message back to the user/room, you must use the `modify` and `read` accessors:

```typescript
// Example: Securely constructing a message and echoing it back to the execution room
const message = modify.getCreator().startMessage()
    .setSender(context.getSender())
    .setRoom(context.getRoom())
    .setText(`Here is your custom response!`);

await modify.getCreator().finish(message);
```

### 3. Registering the Command
In the main app class (which extends `App`), register the slash command in the `extendConfiguration` method:

```typescript
import { App } from '@rocket.chat/apps-engine/definition/App';
import { IConfigurationExtend } from '@rocket.chat/apps-engine/definition/accessors';
import { MySlashCommand } from './commands/MySlashCommand';

export class MyRocketChatApp extends App {
    protected async extendConfiguration(configuration: IConfigurationExtend): Promise<void> {
        await configuration.slashcommands.provideSlashCommand(new MySlashCommand());
    }
}
```

## Safety Constraints & Best Practices

- **Never trigger from a message listener without a sender check.** If generating any message listeners (`IPreMessageSentPrevent`, etc.) alongside the command, you MUST ensure you ignore messages sent by the App itself or the bot user to prevent infinite message loops.
- **Error Handling**: Wrap external API calls (`http.get()`, `http.post()`) in `try/catch` and notify the user using the `modify.getNotifier().notifyUser()` method if anything fails.
- **Permissions**: Make sure required permissions are defined in `app.json` if relying on specific endpoints or data.
- **Code Documentation**: Always generate clean, objective JSDoc comments explaining the business logic and API interactions in the final output. The generated app should serve as a readable template for junior developers.
