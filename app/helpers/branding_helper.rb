# frozen_string_literal: true

module BrandingHelper
  def render_logo
    content_tag(:img, nil, src: frontend_asset_path('images/logos/logo_dark.png'), alt: 'Whippy Edition', class: 'logo logo--icon')
  end

  def logo_as_symbol_icon
    content_tag(:img, nil, src: frontend_asset_path('images/logos/logo_dark.png'), alt: 'Whippy Edition', class: 'logo logo--icon')
  end

  def logo_as_symbol_wordmark
    content_tag(:img, nil, src: frontend_asset_path('images/logos/wordmark_dark.png'), alt: 'Whippy Edition', class: 'logo logo--wordmark')
  end
end
