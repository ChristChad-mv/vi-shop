import asyncio
import os
from architect.generator import Architect

async def test_architect():
    print("--- Test Architect ---")
    prompt = "Je suis Jean, je vends des vélos de route hybrides de luxe. Mon magasin s'appelle VeloLuxe. Je veux un ton expert et passionné. Le prix minimum est de 2000€."
    
    # Check if API KEY is set
    if not os.getenv("GOOGLE_API_KEY"):
        print("Warning: GOOGLE_API_KEY not set. This test will fail unless you set it.")
        return

    architect = Architect()
    blueprint = await architect.generate_blueprint(prompt)
    
    print("\nBlueprint généré :")
    print(blueprint.model_dump_json(indent=2))

if __name__ == "__main__":
    asyncio.run(test_architect())
