"""Simple helper to create the development database tables."""
from app.database import engine
from app import models


def main():
    print("Creating database tables...")
    models.Base.metadata.create_all(bind=engine)
    print("Done.")


if __name__ == "__main__":
    main()
