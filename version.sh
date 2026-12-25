#!/bin/sh
# Ejecutar antes de publicar cambios en css/ o js/: obliga a los navegadores a cargar los archivos nuevos.
cd "$(dirname "$0")" || exit 1
v=$(cat css/*.css js/*.js js/vendor/* | sha1sum | cut -c1-8)
sed -i -E "s/((href|src)=\"(css|js)\/[^\"?]+\.(css|js))(\?v=[^\"]*)?\"/\1?v=$v\"/g" ./*.html
echo "Versión $v"
