#!/bin/bash

# French version
sed 's/lang="de"/lang="fr"/g; s/GAG Rezept-Leitfaden/Guide des Recettes GAG/g; s/Vollständige Grow a Garden Koch-Rezepte/Recettes Complètes de Cuisine Grow a Garden/g; s/Chris P Bestellungen/Commandes Chris P/g; s/🇩🇪/🇫🇷/g; s/ DE/ FR/g; s/Deutsch/Français/g; s/index-de\.html/index-fr.html/g; s/Startseite/Accueil/g; s/Rezepte/Recettes/g; s/Über uns/À Propos/g; s/Kontakt/Contact/g; s/GAG Rezept/Recette GAG/g; s/class="active">🇩🇪 Deutsch/class="active">🇫🇷 Français/g' index-de.html > index-fr.html

# Spanish version  
sed 's/lang="de"/lang="es"/g; s/GAG Rezept-Leitfaden/Guía de Recetas GAG/g; s/Vollständige Grow a Garden Koch-Rezepte/Recetas Completas de Cocina Grow a Garden/g; s/Chris P Bestellungen/Pedidos Chris P/g; s/🇩🇪/🇪🇸/g; s/ DE/ ES/g; s/Deutsch/Español/g; s/index-de\.html/index-es.html/g; s/Startseite/Inicio/g; s/Rezepte/Recetas/g; s/Über uns/Acerca de/g; s/Kontakt/Contacto/g; s/GAG Rezept/Receta GAG/g; s/class="active">🇩🇪 Deutsch/class="active">🇪🇸 Español/g' index-de.html > index-es.html

echo "Translations created"
