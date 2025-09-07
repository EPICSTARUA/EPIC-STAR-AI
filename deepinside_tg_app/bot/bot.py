import logging
import os
import json
import requests
import xmltodict
from telegram import Update, WebAppInfo, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, MessageHandler, filters, ContextTypes

# Enable logging
logging.basicConfig(
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s", level=logging.INFO
)
logger = logging.getLogger(__name__)

# The URL of your web app. This needs to be a public HTTPS URL.
WEB_APP_URL = "https://www.deepinside.com.ua" # Placeholder, user needs to change this
PRODUCT_FEED_URL = "https://deepinside.com.ua/merchant-ua.xml"

def update_products_from_feed():
    """
    Fetches product data from the XML feed, transforms it, and writes it to products.js.
    """
    logger.info("Fetching product data from XML feed...")
    try:
        response = requests.get(PRODUCT_FEED_URL)
        response.raise_for_status()  # Raise an exception for bad status codes

        # The provided XML is not well-formed, it's missing a root element.
        # We'll wrap it in a root element to make it parsable.
        xml_content = b"<root>" + response.content + b"</root>"

        data = xmltodict.parse(xml_content)

        offers = data.get('root', {}).get('shop', {}).get('offers', {}).get('offer', [])

        products_for_frontend = []
        for offer in offers:
            # Skip items that are not in stock
            if offer.get('@available') != 'true':
                continue

            price_text = offer.get('price', '0').replace(' ', '')

            products_for_frontend.append({
                'id': offer.get('@id'),
                'name': offer.get('name'),
                'price': float(price_text),
                'description': offer.get('description', 'No description available.'),
                'image': offer.get('picture')
            })

        # Write the data to products.js
        frontend_js_path = os.path.join(os.path.dirname(__file__), '..', 'frontend', 'products.js')
        with open(frontend_js_path, 'w', encoding='utf-8') as f:
            f.write("const products = ")
            json.dump(products_for_frontend, f, ensure_ascii=False, indent=4)
            f.write(";")

        logger.info(f"Successfully updated products.js with {len(products_for_frontend)} products.")

    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to fetch XML feed: {e}")
    except Exception as e:
        logger.error(f"An error occurred during product feed processing: {e}")


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """
    Sends a message with a button that opens the web app.
    """
    web_app_info = WebAppInfo(url=WEB_APP_URL)
    keyboard = [
        [
            InlineKeyboardButton(
                "Open Shop",
                web_app=web_app_info,
            )
        ]
    ]
    reply_markup = InlineKeyboardMarkup(keyboard)

    await update.message.reply_text(
        "Welcome to the Deep Inside shop bot! Click the button below to start shopping.",
        reply_markup=reply_markup,
    )

async def web_app_data(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """
    Processes the data received from the web app.
    """
    try:
        data = json.loads(update.message.web_app_data.data)
        user = data.get('user', {})
        first_name = user.get('first_name', 'Customer')

        order_summary = "Thank you for your order, {}!\n\n".format(first_name)
        order_summary += "Order summary:\n"

        for item_id, quantity in data['items'].items():
            order_summary += f"- Product ID: {item_id}, Quantity: {quantity}\n"

        order_summary += "\nA manager will contact you shortly to confirm the details and payment."

        await update.message.reply_text(order_summary)

    except (json.JSONDecodeError, KeyError) as e:
        logger.error(f"Error processing web app data: {e}")
        await update.message.reply_text("Sorry, there was an error processing your order. Please try again.")


def main() -> None:
    """Start the bot."""
    # Update product data on startup
    update_products_from_feed()

    # Get the bot token from an environment variable
    token = os.environ.get("TELEGRAM_BOT_TOKEN")
    if not token:
        logger.error("TELEGRAM_BOT_TOKEN environment variable not set.")
        return

    # Create the Application and pass it your bot's token.
    application = Application.builder().token(token).build()

    # Add handlers
    application.add_handler(CommandHandler("start", start))
    application.add_handler(MessageHandler(filters.StatusUpdate.WEB_APP_DATA, web_app_data))

    # Run the bot until the user presses Ctrl-C
    logger.info("Bot is starting...")
    application.run_polling()
    logger.info("Bot has stopped.")


if __name__ == "__main__":
    main()
