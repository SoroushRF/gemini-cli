/*
 * Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { IHttp, IModify, IPersistence, IRead } from '@rocket.chat/apps-engine/definition/accessors';
import { ISlashCommand, SlashCommandContext } from '@rocket.chat/apps-engine/definition/slashcommands';

export class AppleStockCommand implements ISlashCommand {
    public command = 'apple-stock';
    public i18nParamsExample = '';
    public i18nDescription = 'Fetch the current price of Apple stock (AAPL)';
    public providesPreview = false;

    public async executor(context: SlashCommandContext, read: IRead, modify: IModify, http: IHttp, persis: IPersistence): Promise<void> {
        const url = 'https://query1.finance.yahoo.com/v8/finance/chart/AAPL';
        
        const response = await http.get(url);
        
        if (response.statusCode !== 200 || !response.data) {
            await this.sendMessage(context, modify, 'Unable to fetch Apple stock price at the moment. Please try again later.');
            return;
        }

        try {
            const data = response.data;
            const price = data.chart.result[0].meta.regularMarketPrice;
            const currency = data.chart.result[0].meta.currency;
            const symbol = data.chart.result[0].meta.symbol;

            const message = `The current price of *${symbol}* (Apple Inc.) is *${currency} ${price.toFixed(2)}*.`;
            await this.sendMessage(context, modify, message);
        } catch (error) {
            await this.sendMessage(context, modify, 'Error parsing stock data. The API format might have changed.');
        }
    }

    private async sendMessage(context: SlashCommandContext, modify: IModify, text: string): Promise<void> {
        const builder = modify.getCreator().startMessage();
        builder.setRoom(context.getRoom());
        builder.setSender(context.getSender());
        builder.setText(text);
        
        await modify.getCreator().finish(builder);
    }
}
