"""Page Object Model for the Home Services Work Order Portal."""

from playwright.sync_api import Locator, Page


class WorkOrdersPage:
    def __init__(self, page: Page, base_url: str) -> None:
        self.page = page
        self.base_url = base_url

    def goto(self) -> None:
        self.page.goto(self.base_url, wait_until="domcontentloaded")

    @property
    def title_input(self) -> Locator:
        return self.page.get_by_test_id("title-input")

    @property
    def category_select(self) -> Locator:
        return self.page.get_by_test_id("category-select")

    @property
    def priority_select(self) -> Locator:
        return self.page.get_by_test_id("priority-select")

    @property
    def create_submit(self) -> Locator:
        return self.page.get_by_test_id("create-submit")

    @property
    def form_error(self) -> Locator:
        return self.page.get_by_test_id("form-error")

    @property
    def status_filter(self) -> Locator:
        return self.page.get_by_test_id("status-filter")

    @property
    def table_body(self) -> Locator:
        return self.page.get_by_test_id("wo-tbody")

    def create_work_order(self, title: str, category: str, priority: str = "Major") -> None:
        self.title_input.fill(title)
        self.category_select.select_option(category)
        self.priority_select.select_option(priority)
        self.create_submit.click()

    def filter_by_status(self, status: str) -> None:
        self.status_filter.select_option(status)

    def status_badge(self, work_order_id: int) -> Locator:
        return self.page.get_by_test_id(f"wo-status-{work_order_id}")

    def advance_status(self, work_order_id: int) -> None:
        self.page.get_by_test_id(f"advance-btn-{work_order_id}").click()
