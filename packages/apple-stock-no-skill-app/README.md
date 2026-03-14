# Apple Stock no-skill Rocket.Chat App

A simple Rocket.Chat app that allows users to fetch the current price of Apple stock (AAPL) using a slash command.

## Installation

1. Install the Rocket.Chat Apps-Engine CLI:
   ```bash
   npm install -g @rocket.chat/apps-cli
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Deploy the app to your Rocket.Chat server:
   ```bash
   rc-apps deploy --url <your_server_url> --username <your_username> --password <your_password>
   ```

## Usage

In any channel or direct message, type:
```
/apple-stock
```
The app will respond with the current price of AAPL.

## Features

- Uses a public Yahoo Finance API to fetch real-time data.
- Handles error gracefully if the API is unreachable or returns invalid data.
- Written in TypeScript for better type safety and maintainability.
