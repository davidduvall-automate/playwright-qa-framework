"""Playwright UI end-to-end tests following AAA structure."""

from playwright.sync_api import Page, expect

from pages.work_orders_page import WorkOrdersPage


def test_verify_work_order_creation_displays_new_row(page: Page, base_url: str) -> None:
    # Arrange
    portal = WorkOrdersPage(page, base_url)
    portal.goto()

    # Act
    portal.create_work_order("Repair gutter downspout", "Roofing", "Major")

    # Assert
    expect(portal.table_body).to_contain_text("Repair gutter downspout")
    expect(portal.form_error).to_be_hidden()


def test_verify_short_title_displays_validation_error(page: Page, base_url: str) -> None:
    # Arrange
    portal = WorkOrdersPage(page, base_url)
    portal.goto()

    # Act
    portal.create_work_order("Hi", "Plumbing", "Minor")

    # Assert
    expect(portal.form_error).to_be_visible()
    expect(portal.form_error).to_contain_text("at least 3 characters")


def test_verify_status_filter_narrows_visible_work_orders(page: Page, base_url: str) -> None:
    # Arrange
    portal = WorkOrdersPage(page, base_url)
    portal.goto()

    # Act
    portal.filter_by_status("In Progress")

    # Assert
    expect(portal.table_body).to_contain_text("Replace HVAC air filter")
    expect(portal.table_body).not_to_contain_text("Inspect upstairs bathroom leak")


def test_verify_advancing_status_updates_badge(page: Page, base_url: str) -> None:
    # Arrange
    portal = WorkOrdersPage(page, base_url)
    portal.goto()
    expect(portal.status_badge(101)).to_have_text("Open")

    # Act
    portal.advance_status(101)

    # Assert
    expect(portal.status_badge(101)).to_have_text("In Progress")
