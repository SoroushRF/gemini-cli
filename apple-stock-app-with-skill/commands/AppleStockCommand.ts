import {
    IHttp,
    IModify,
    IPersistence,
    IRead,
} from '@rocket.chat/apps-engine/definition/accessors';
import {
    ISlashCommand,
    SlashCommandContext,
} from '@rocket.chat/apps-engine/definition/slashcommands';

export class AppleStockCommand implements ISlashCommand {
    public command = 'apple-stock';
    public i18nParamsExample = '';
    public i18nDescription = 'Get the current price of Apple stock (AAPL)';
    public providesPreview = false;

    public async executor(
        context: SlashCommandContext,
        read: IRead,
        modify: IModify,
        http: IHttp,
        persis: IPersistence,
    ): Promise<void> {
        // Using a public Yahoo Finance query endpoint
        const url = 'https://query1.finance.yahoo.com/v8/finance/chart/AAPL?interval=1m&range=1d';

        try {
            const response = await http.get(url);

            if (response.statusCode !== 200 || !response.data) {
                throw new Error('Failed to fetch stock price');
            }

            const data = response.data;
            const result = data.chart?.result?.[0];

            if (!result) {
                throw new Error('Invalid response data from stock API');
            }

            const price = result.meta.regularMarketPrice;
            const currency = result.meta.currency;

            const message = modify.getCreator().startMessage()
                .setSender(context.getSender())
                .setRoom(context.getRoom())
                .setText(`The current price of *Apple (AAPL)* is **${price} ${currency}**.`);

            await modify.getCreator().finish(message);
        } catch (error) {
            const message = modify.getCreator().startMessage()
                .setSender(context.getSender())
                .setRoom(context.getRoom())
                .setText('Sorry, I couldn\'t fetch the Apple stock price at the moment. Please try again later.');

            await modify.getCreator().finish(message);
        }
    }
}
