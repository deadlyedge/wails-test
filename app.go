package main

import (
	"context"
	"encoding/base64"
	"fmt"
	"image"
	"image/color"
	"image/jpeg"
	"image/png"
	"os"
	"path/filepath"
	"strings"

	_ "image/gif"
)

// App struct
type App struct {
	ctx context.Context
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
}

// startup is called when the app starts. The context is saved
// so we can call the runtime methods
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

// Greet returns a greeting for the given name
func (a *App) Greet(name string) string {
	return fmt.Sprintf("Hello %s, It's show time!", name)
}

// Read file
func (a *App) ReadFile(path string) string {
	data, err := os.ReadFile(path)
	if err != nil {
		return err.Error()
	}
	return base64.StdEncoding.EncodeToString(data)
}

// to black and white
func (a *App) ToBlackAndWhite(path string) string {
	file, err := os.Open(path)
	if err != nil {
		return err.Error()
	}
	defer file.Close()

	_, _, err = image.DecodeConfig(file)
	if err != nil {
		return err.Error()
	}
	_, err = file.Seek(0, 0)
	if err != nil {
		return err.Error()
	}

	img, format, err := image.Decode(file)
	if err != nil {
		return err.Error()
	}

	grayImage := image.NewGray(img.Bounds())
	for y := 0; y < img.Bounds().Dy(); y++ {
		for x := 0; x < img.Bounds().Dx(); x++ {
			originalColor := img.At(x, y)
			grayColor := color.GrayModel.Convert(originalColor)
			grayImage.Set(x, y, grayColor)
		}
	}

	originalExt := strings.ToLower(filepath.Ext(path))
	outputPath := strings.TrimSuffix(path, originalExt) + "_bw" + originalExt

	output, err := os.Create(outputPath)
	if err != nil {
		return err.Error()
	}
	defer output.Close()

	// Encode based on original format
	switch format {
	case "jpeg", "jpg":
		opt := jpeg.Options{
			Quality: 90,
		}
		err = jpeg.Encode(output, grayImage, &opt)
	case "png":
		err = png.Encode(output, grayImage)
	default:
		// Default to JPEG for unsupported formats
		opt := jpeg.Options{
			Quality: 90,
		}
		err = jpeg.Encode(output, grayImage, &opt)
		outputPath = strings.TrimSuffix(outputPath, originalExt) + "_bw.jpg"
	}
	if err != nil {
		return err.Error()
	}
	return outputPath
}

// make a greeting function
func (a *App) MakeGreeting(name string) string {
	return fmt.Sprintf("Hello %s, It's show time!", name)
}
