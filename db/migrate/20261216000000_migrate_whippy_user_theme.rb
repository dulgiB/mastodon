# frozen_string_literal: true

# Whippy Edition shipped every look as its own forced-light or forced-dark
# bundle, so a user's `web.color_scheme` never mattered and is often stale
# (upstream's 20260209143308 turned `default` into dark, which this fork's
# light `default` never was). From Mastodon 5 the bundles follow the colour
# scheme instead, so carry over what each user actually saw.
class MigrateWhippyUserTheme < ActiveRecord::Migration[8.0]
  disable_ddl_transaction!

  # Dummy classes, to make migration possible across version changes
  class User < ApplicationRecord; end

  MAPPING = {
    'default' => ['default', 'light', nil],
    'theme-ui-light' => ['default', 'light', nil],
    'theme-ui-dark' => ['default', 'dark', nil],
    'bird-ui-light' => ['bird-ui', 'light', nil],
    'bird-ui-dark' => ['bird-ui', 'dark', nil],
    'mastodon-light' => ['mastodon', 'light', 'auto'],
    'mastodon-dark' => ['mastodon', 'dark', 'auto'],
    'contrast' => ['mastodon', 'dark', 'high'],
  }.freeze

  def up
    User.where.not(settings: nil).find_each do |user|
      settings = JSON.parse(user.attributes_before_type_cast['settings'])
      next if settings.nil? || !MAPPING.key?(settings['theme'])

      theme, color_scheme, contrast = MAPPING[settings['theme']]

      settings['theme'] = theme
      settings['web.color_scheme'] = color_scheme
      settings['web.contrast'] = contrast if contrast

      user.update_column('settings', JSON.generate(settings))
    end
  end

  def down; end
end
